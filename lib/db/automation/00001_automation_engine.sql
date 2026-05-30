-- ============================================================================
-- KHATA PRO AUTOMATION ENGINE
-- PostgreSQL Triggers, Functions, Views & RLS Policies
-- ============================================================================

-- ============================================================================
-- PART 1: CORE UTILITY FUNCTIONS
-- ============================================================================

-- Auto-update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Generate sequential entry number per fiscal year
CREATE OR REPLACE FUNCTION generate_entry_number(p_org_id UUID, p_fiscal_year_id UUID, p_prefix TEXT)
RETURNS TEXT AS $$
DECLARE
  next_seq INTEGER;
  fy_label TEXT;
BEGIN
  SELECT label INTO fy_label FROM fiscal_years WHERE id = p_fiscal_year_id;

  SELECT COALESCE(MAX(CAST(SPLIT_PART(entry_number, '-', 3) AS INTEGER)), 0) + 1
  INTO next_seq
  FROM journal_entries
  WHERE organization_id = p_org_id
    AND fiscal_year_id = p_fiscal_year_id;

  RETURN p_prefix || '-' || fy_label || '-' || LPAD(next_seq::TEXT, 5, '0');
END;
$$ LANGUAGE plpgsql;

-- Generate sequential invoice number
CREATE OR REPLACE FUNCTION generate_invoice_number(p_org_id UUID, p_fiscal_year_id UUID)
RETURNS TEXT AS $$
DECLARE
  next_seq INTEGER;
  fy_label TEXT;
BEGIN
  SELECT label INTO fy_label FROM fiscal_years WHERE id = p_fiscal_year_id;

  SELECT COALESCE(MAX(CAST(SPLIT_PART(invoice_number, '-', 3) AS INTEGER)), 0) + 1
  INTO next_seq
  FROM invoices
  WHERE organization_id = p_org_id
    AND fiscal_year_id = p_fiscal_year_id;

  RETURN 'INV-' || fy_label || '-' || LPAD(next_seq::TEXT, 5, '0');
END;
$$ LANGUAGE plpgsql;


-- ============================================================================
-- PART 2: ACCOUNTING AUTOMATION
-- ============================================================================

-- Validate journal entry is balanced (debits = credits)
CREATE OR REPLACE FUNCTION validate_journal_balance()
RETURNS TRIGGER AS $$
DECLARE
  total_debit NUMERIC;
  total_credit NUMERIC;
BEGIN
  SELECT COALESCE(SUM(debit), 0), COALESCE(SUM(credit), 0)
  INTO total_debit, total_credit
  FROM journal_items
  WHERE journal_entry_id = NEW.journal_entry_id;

  IF ROUND(total_debit::numeric, 2) <> ROUND(total_credit::numeric, 2) THEN
    RAISE EXCEPTION 'Journal entry is unbalanced: Debits (%) != Credits (%)', total_debit, total_credit;
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Auto-assign entry number on insert
CREATE OR REPLACE FUNCTION auto_assign_entry_number()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.entry_number IS NULL THEN
    NEW.entry_number := generate_entry_number(
      NEW.organization_id,
      NEW.fiscal_year_id,
      CASE NEW.transaction_type
        WHEN 'journal' THEN 'JV'
        WHEN 'payment' THEN 'PV'
        WHEN 'receipt' THEN 'RV'
        WHEN 'contra' THEN 'CV'
        WHEN 'sales' THEN 'SV'
        WHEN 'purchase' THEN 'PV'
        ELSE 'JE'
      END
    );
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Auto-invoice accounting: on invoice confirm, post journal entry
CREATE OR REPLACE FUNCTION auto_post_invoice_accounting()
RETURNS TRIGGER AS $$
DECLARE
  je_id UUID;
  customer_account_id UUID;
  sales_account_id UUID;
  vat_payable_id UUID;
  org_settings RECORD;
BEGIN
  IF NEW.status = 'confirmed' AND OLD.status = 'draft' THEN
    -- Get default accounts from org settings or COA
    SELECT id INTO customer_account_id FROM chart_of_accounts
    WHERE organization_id = NEW.organization_id AND code = '1101' -- Accounts Receivable
    LIMIT 1;

    SELECT id INTO sales_account_id FROM chart_of_accounts
    WHERE organization_id = NEW.organization_id AND code = '4101' -- Sales Revenue
    LIMIT 1;

    SELECT id INTO vat_payable_id FROM chart_of_accounts
    WHERE organization_id = NEW.organization_id AND code = '2102' -- VAT Payable
    LIMIT 1;

    -- Create journal entry
    INSERT INTO journal_entries (
      organization_id, branch_id, fiscal_year_id, entry_date, entry_date_ad,
      transaction_type, narration, is_posted, status, created_by_id
    ) VALUES (
      NEW.organization_id, NEW.branch_id, NEW.fiscal_year_id,
      NEW.invoice_date, NEW.invoice_date_ad,
      'sales', 'Invoice ' || NEW.invoice_number, true, 'approved', NEW.created_by_id
    ) RETURNING id INTO je_id;

    -- Debit: Customer/Accounts Receivable
    INSERT INTO journal_items (journal_entry_id, account_id, debit, narration)
    VALUES (je_id, customer_account_id, NEW.total_amount, 'Invoice ' || NEW.invoice_number);

    -- Credit: Sales Revenue (taxable amount)
    INSERT INTO journal_items (journal_entry_id, account_id, credit, narration)
    VALUES (je_id, sales_account_id, NEW.taxable_amount, 'Invoice ' || NEW.invoice_number);

    -- Credit: VAT Payable (if any)
    IF NEW.vat_amount > 0 THEN
      INSERT INTO journal_items (journal_entry_id, account_id, credit, narration)
      VALUES (je_id, vat_payable_id, NEW.vat_amount, 'VAT on Invoice ' || NEW.invoice_number);
    END IF;
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;


-- ============================================================================
-- PART 3: INVENTORY AUTOMATION
-- ============================================================================

-- Auto-update stock quantity on stock movement
CREATE OR REPLACE FUNCTION update_stock_balance()
RETURNS TRIGGER AS $$
BEGIN
  -- Update product aggregate quantity
  -- This is handled by the application layer for flexibility
  -- But we maintain a running balance via stock_movements table
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Calculate COGS using FIFO method
CREATE OR REPLACE FUNCTION calculate_fifo_cogs(
  p_product_id UUID,
  p_organization_id UUID,
  p_warehouse_id UUID,
  p_quantity NUMERIC
)
RETURNS TABLE(cogs_amount NUMERIC, batch_details JSONB) AS $$
DECLARE
  remaining_qty NUMERIC := p_quantity;
  total_cogs NUMERIC := 0;
  batch_records JSONB := '[]'::JSONB;
  batch_rec RECORD;
BEGIN
  FOR batch_rec IN
    SELECT id, quantity, cost_price
    FROM batches
    WHERE product_id = p_product_id
      AND organization_id = p_organization_id
      AND warehouse_id = p_warehouse_id
      AND quantity > 0
    ORDER BY created_at ASC  -- FIFO: oldest first
  LOOP
    IF remaining_qty <= 0 THEN EXIT; END IF;

    DECLARE
      used_qty NUMERIC;
      cost NUMERIC;
    BEGIN
      used_qty := LEAST(batch_rec.quantity, remaining_qty);
      cost := used_qty * batch_rec.cost_price;

      batch_records := batch_records || JSONB_BUILD_OBJECT(
        'batch_id', batch_rec.id,
        'quantity', used_qty,
        'cost_price', batch_rec.cost_price,
        'total', cost
      );

      total_cogs := total_cogs + cost;
      remaining_qty := remaining_qty - used_qty;

      -- Update batch quantity
      UPDATE batches
      SET quantity = quantity - used_qty
      WHERE id = batch_rec.id;
    END;
  END LOOP;

  RETURN QUERY SELECT total_cogs, batch_records;
END;
$$ LANGUAGE plpgsql;

-- Auto-reorder trigger: check stock level after movement
CREATE OR REPLACE FUNCTION check_reorder_level()
RETURNS TRIGGER AS $$
DECLARE
  current_stock NUMERIC;
  reorder_level NUMERIC;
  reorder_qty NUMERIC;
  product_name TEXT;
BEGIN
  SELECT p.reorder_level, p.reorder_quantity, p.name
  INTO reorder_level, reorder_qty, product_name
  FROM products p
  WHERE p.id = NEW.product_id;

  IF reorder_level IS NULL THEN
    RETURN NEW;
  END IF;

  -- Calculate current stock for this product/warehouse
  SELECT COALESCE(SUM(
    CASE WHEN movement_type IN ('receipt', 'transfer_in', 'return', 'adjustment_in')
      THEN quantity
      ELSE -quantity
    END
  ), 0)
  INTO current_stock
  FROM stock_movements
  WHERE product_id = NEW.product_id
    AND warehouse_id = NEW.warehouse_id
    AND organization_id = NEW.organization_id;

  IF current_stock <= reorder_level THEN
    -- Insert reorder alert (handled by application layer via notification)
    INSERT INTO reorder_alerts (organization_id, product_id, warehouse_id, current_stock, reorder_level, suggested_qty)
    VALUES (NEW.organization_id, NEW.product_id, NEW.warehouse_id, current_stock, reorder_level, reorder_qty);
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;


-- ============================================================================
-- PART 4: TAX AUTOMATION
-- ============================================================================

-- Auto-calculate VAT on invoice items
CREATE OR REPLACE FUNCTION calculate_item_vat()
RETURNS TRIGGER AS $$
BEGIN
  -- VAT calculation based on tax code
  NEW.tax_amount := CASE NEW.tax_code
    WHEN 'S' THEN ROUND((NEW.amount * 0.13)::numeric, 2)   -- Standard 13%
    WHEN 'Z' THEN 0                                         -- Zero rated
    WHEN 'E' THEN 0                                         -- Exempt
    ELSE 0
  END;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Auto-calculate TDS on payment
CREATE OR REPLACE FUNCTION calculate_tds(
  p_gross_amount NUMERIC,
  p_tds_category TEXT,
  p_is_employee BOOLEAN DEFAULT FALSE
)
RETURNS TABLE(tds_rate NUMERIC, tds_amount NUMERIC, net_amount NUMERIC) AS $$
DECLARE
  v_rate NUMERIC;
  v_threshold NUMERIC;
BEGIN
  -- Get TDS rate from configuration
  SELECT rate, threshold INTO v_rate, v_threshold
  FROM tds_configuration
  WHERE category = p_tds_category AND is_active = true;

  IF p_gross_amount <= v_threshold THEN
    RETURN QUERY SELECT 0::NUMERIC, 0::NUMERIC, p_gross_amount;
  END IF;

  RETURN QUERY SELECT
    v_rate,
    ROUND((p_gross_amount * v_rate)::numeric, 2),
    ROUND((p_gross_amount - (p_gross_amount * v_rate))::numeric, 2);
END;
$$ LANGUAGE plpgsql;


-- ============================================================================
-- PART 5: DEPRECIATION AUTOMATION
-- ============================================================================

-- Calculate annual depreciation per pool (Declining Balance Method)
CREATE OR REPLACE FUNCTION calculate_pool_depreciation(
  p_organization_id UUID,
  p_fiscal_year_id UUID
)
RETURNS TABLE (
  pool TEXT,
  opening_wdv NUMERIC,
  additions NUMERIC,
  disposals NUMERIC,
  depreciation_rate NUMERIC,
  depreciation_amount NUMERIC,
  closing_wdv NUMERIC
) AS $$
DECLARE
  fy_start DATE;
  fy_end DATE;
  pool_rec RECORD;
BEGIN
  SELECT start_date, end_date INTO fy_start, fy_end
  FROM fiscal_years WHERE id = p_fiscal_year_id;

  FOR pool_rec IN
    SELECT DISTINCT pool FROM fixed_assets
    WHERE organization_id = p_organization_id AND is_active = true
  LOOP
    RETURN QUERY
    WITH pool_data AS (
      SELECT
        pool_rec.pool AS pool_name,
        COALESCE(SUM(current_wdv), 0) AS total_opening_wdv,
        COALESCE(SUM(CASE WHEN purchase_date >= fy_start THEN cost_price ELSE 0 END), 0) AS total_additions,
        COALESCE(SUM(CASE WHEN disposal_date BETWEEN fy_start AND fy_end THEN cost_price ELSE 0 END), 0) AS total_disposals,
        MAX(depreciation_rate) AS max_rate
      FROM fixed_assets
      WHERE organization_id = p_organization_id
        AND pool = pool_rec.pool
        AND is_active = true
    )
    SELECT
      pool_name,
      total_opening_wdv,
      total_additions,
      total_disposals,
      max_rate,
      ROUND(((total_opening_wdv + total_additions - total_disposals) * max_rate)::numeric, 2) AS dep_amount,
      ROUND(((total_opening_wdv + total_additions - total_disposals) * (1 - max_rate))::numeric, 2) AS closing
    FROM pool_data;
  END LOOP;
END;
$$ LANGUAGE plpgsql;


-- ============================================================================
-- PART 6: COOPERATIVE AUTOMATION
-- ============================================================================

-- Calculate EMI using Reducing Balance Method
CREATE OR REPLACE FUNCTION calculate_emi(
  p_principal NUMERIC,
  p_annual_rate NUMERIC,
  p_tenure_months INTEGER
)
RETURNS TABLE(emi_amount NUMERIC, total_interest NUMERIC, total_payment NUMERIC) AS $$
DECLARE
  monthly_rate NUMERIC;
  emi NUMERIC;
BEGIN
  monthly_rate := p_annual_rate / 12 / 100;

  IF monthly_rate = 0 THEN
    emi := p_principal / p_tenure_months;
  ELSE
    emi := p_principal * monthly_rate * POWER(1 + monthly_rate, p_tenure_months)
           / (POWER(1 + monthly_rate, p_tenure_months) - 1);
  END IF;

  RETURN QUERY SELECT
    ROUND(emi::numeric, 2),
    ROUND((emi * p_tenure_months - p_principal)::numeric, 2),
    ROUND((emi * p_tenure_months)::numeric, 2);
END;
$$ LANGUAGE plpgsql;

-- Generate loan amortization schedule
CREATE OR REPLACE FUNCTION generate_amortization_schedule(
  p_loan_id UUID
)
RETURNS TABLE(
  installment_no INTEGER,
  due_date DATE,
  principal_amount NUMERIC,
  interest_amount NUMERIC,
  total_amount NUMERIC,
  outstanding_balance NUMERIC
) AS $$
DECLARE
  l RECORD;
  monthly_rate NUMERIC;
  emi NUMERIC;
  balance NUMERIC;
  interest_part NUMERIC;
  principal_part NUMERIC;
  i INTEGER;
  payment_date DATE;
BEGIN
  SELECT * INTO l FROM loans WHERE id = p_loan_id;

  monthly_rate := l.interest_rate / 12 / 100;
  balance := l.disbursed_amount;

  IF monthly_rate = 0 THEN
    emi := balance / l.tenure_months;
  ELSE
    emi := balance * monthly_rate * POWER(1 + monthly_rate, l.tenure_months)
           / (POWER(1 + monthly_rate, l.tenure_months) - 1);
  END IF;

  payment_date := l.disbursed_date;

  FOR i IN 1..l.tenure_months LOOP
    interest_part := balance * monthly_rate;
    principal_part := emi - interest_part;
    balance := balance - principal_part;
    payment_date := payment_date + INTERVAL '1 month';

    RETURN QUERY SELECT
      i,
      payment_date,
      ROUND(principal_part::numeric, 2),
      ROUND(interest_part::numeric, 2),
      ROUND(emi::numeric, 2),
      GREATEST(ROUND(balance::numeric, 2), 0);
  END LOOP;
END;
$$ LANGUAGE plpgsql;

-- Auto-calculate saving interest
CREATE OR REPLACE FUNCTION calculate_saving_interest(
  p_saving_account_id UUID,
  p_from_date DATE,
  p_to_date DATE
)
RETURNS NUMERIC AS $$
DECLARE
  account RECORD;
  daily_balance NUMERIC;
  total_interest NUMERIC := 0;
  day_count INTEGER;
BEGIN
  SELECT * INTO account FROM saving_accounts WHERE id = p_saving_account_id;

  day_count := p_to_date - p_from_date;

  -- Daily balance method: average balance * rate * days / 365
  SELECT COALESCE(AVG(balance_after), 0)
  INTO daily_balance
  FROM saving_transactions
  WHERE saving_account_id = p_saving_account_id
    AND transaction_date BETWEEN p_from_date AND p_to_date;

  total_interest := daily_balance * (account.interest_rate / 100) * day_count / 365;

  RETURN ROUND(total_interest::numeric, 2);
END;
$$ LANGUAGE plpgsql;


-- ============================================================================
-- PART 7: BUDGET AUTOMATION
-- ============================================================================

-- Compare budget vs actuals
CREATE OR REPLACE FUNCTION get_budget_vs_actual(
  p_budget_id UUID,
  p_period TEXT DEFAULT NULL -- 'M1','M2',..., or NULL for annual
)
RETURNS TABLE(
  account_id UUID,
  account_name TEXT,
  budget_amount NUMERIC,
  actual_amount NUMERIC,
  variance_amount NUMERIC,
  variance_percent NUMERIC,
  utilization_percent NUMERIC
) AS $$
DECLARE
  b RECORD;
  month_filter TEXT;
BEGIN
  SELECT * INTO b FROM budgets WHERE id = p_budget_id;

  RETURN QUERY
  SELECT
    bl.account_id,
    coa.name AS account_name,
    bl.annual_amount AS budget_amount,
    COALESCE(SUM(CASE
      WHEN je.transaction_type IN ('payment', 'journal', 'purchase') THEN ji.debit
      WHEN je.transaction_type IN ('receipt', 'sales') THEN ji.credit
      ELSE 0
    END), 0) AS actual_amount,
    (bl.annual_amount - COALESCE(SUM(ji.debit), 0)) AS variance_amount,
    CASE
      WHEN bl.annual_amount > 0
      THEN ROUND(((bl.annual_amount - COALESCE(SUM(ji.debit), 0)) / bl.annual_amount * 100)::numeric, 2)
      ELSE 0
    END AS variance_percent,
    CASE
      WHEN bl.annual_amount > 0
      THEN ROUND((COALESCE(SUM(ji.debit), 0) / bl.annual_amount * 100)::numeric, 2)
      ELSE 0
    END AS utilization_percent
  FROM budget_lines bl
  JOIN chart_of_accounts coa ON coa.id = bl.account_id
  LEFT JOIN journal_items ji ON ji.account_id = bl.account_id
  LEFT JOIN journal_entries je ON je.id = ji.journal_entry_id
    AND je.organization_id = b.organization_id
    AND je.is_posted = true
  WHERE bl.budget_id = p_budget_id
  GROUP BY bl.account_id, coa.name, bl.annual_amount;
END;
$$ LANGUAGE plpgsql;


-- ============================================================================
-- PART 8: FINANCIAL REPORT VIEWS
-- ============================================================================

-- Trial Balance View
CREATE OR REPLACE VIEW vw_trial_balance AS
SELECT
  coa.id AS account_id,
  coa.code,
  coa.name,
  coa.name_ne,
  coa.type,
  coa.normal_balance,
  COALESCE(SUM(ji.debit), 0) AS total_debit,
  COALESCE(SUM(ji.credit), 0) AS total_credit,
  CASE
    WHEN coa.normal_balance = 'debit'
    THEN COALESCE(SUM(ji.debit), 0) - COALESCE(SUM(ji.credit), 0)
    ELSE COALESCE(SUM(ji.credit), 0) - COALESCE(SUM(ji.debit), 0)
  END AS balance
FROM chart_of_accounts coa
LEFT JOIN journal_items ji ON ji.account_id = coa.id
LEFT JOIN journal_entries je ON je.id = ji.journal_entry_id AND je.is_posted = true
GROUP BY coa.id, coa.code, coa.name, coa.name_ne, coa.type, coa.normal_balance
ORDER BY coa.code;

-- Profit & Loss View
CREATE OR REPLACE VIEW vw_profit_loss AS
SELECT
  coa.type,
  coa.normal_balance,
  SUM(CASE WHEN coa.normal_balance = 'credit' THEN ji.credit - ji.debit ELSE 0 END) AS income,
  SUM(CASE WHEN coa.normal_balance = 'debit' THEN ji.debit - ji.credit ELSE 0 END) AS expenses,
  SUM(CASE
    WHEN coa.type = 'income' AND coa.normal_balance = 'credit' THEN ji.credit - ji.debit
    WHEN coa.type = 'expense' AND coa.normal_balance = 'debit' THEN ji.debit - ji.credit
    ELSE 0
  END) AS net_amount
FROM chart_of_accounts coa
JOIN journal_items ji ON ji.account_id = coa.id
JOIN journal_entries je ON je.id = ji.journal_entry_id AND je.is_posted = true
WHERE coa.type IN ('income', 'expense')
GROUP BY coa.type, coa.normal_balance;

-- Balance Sheet View
CREATE OR REPLACE VIEW vw_balance_sheet AS
SELECT
  coa.type,
  coa.normal_balance,
  SUM(ji.debit) AS total_debit,
  SUM(ji.credit) AS total_credit,
  CASE
    WHEN coa.type IN ('asset', 'expense') THEN SUM(ji.debit) - SUM(ji.credit)
    ELSE SUM(ji.credit) - SUM(ji.debit)
  END AS balance
FROM chart_of_accounts coa
JOIN journal_items ji ON ji.account_id = coa.id
JOIN journal_entries je ON je.id = ji.journal_entry_id AND je.is_posted = true
WHERE coa.type IN ('asset', 'liability', 'equity')
GROUP BY coa.type, coa.normal_balance;

-- Inventory Valuation View (FIFO)
CREATE OR REPLACE VIEW vw_inventory_valuation AS
SELECT
  p.id AS product_id,
  p.name AS product_name,
  p.sku,
  COALESCE(SUM(b.quantity), 0) AS total_quantity,
  COALESCE(SUM(b.quantity * b.cost_price), 0) AS total_value,
  CASE
    WHEN COALESCE(SUM(b.quantity), 0) > 0
    THEN ROUND((SUM(b.quantity * b.cost_price) / SUM(b.quantity))::numeric, 2)
    ELSE 0
  END AS avg_cost
FROM products p
LEFT JOIN batches b ON b.product_id = p.id AND b.is_active = true
WHERE p.is_active = true
GROUP BY p.id, p.name, p.sku;

-- VAT Return Summary View
CREATE OR REPLACE VIEW vw_vat_summary AS
SELECT
  organization_id,
  period,
  SUM(CASE WHEN transaction_type = 'sales' THEN taxable_amount ELSE 0 END) AS total_sales,
  SUM(CASE WHEN transaction_type = 'sales' THEN vat_amount ELSE 0 END) AS output_vat,
  SUM(CASE WHEN transaction_type = 'purchase' THEN taxable_amount ELSE 0 END) AS total_purchases,
  SUM(CASE WHEN transaction_type = 'purchase' THEN vat_amount ELSE 0 END) AS input_vat,
  SUM(CASE WHEN transaction_type = 'sales' THEN vat_amount ELSE 0 END)
  - SUM(CASE WHEN transaction_type = 'purchase' THEN vat_amount ELSE 0 END) AS net_vat_payable
FROM vat_transactions
GROUP BY organization_id, period;

-- TDS Summary View
CREATE OR REPLACE VIEW vw_tds_summary AS
SELECT
  organization_id,
  tds_category,
  period,
  COUNT(*) AS transaction_count,
  SUM(gross_amount) AS total_gross,
  SUM(tds_amount) AS total_tds_deducted,
  SUM(net_amount) AS total_net_paid
FROM tds_transactions
GROUP BY organization_id, tds_category, period;

-- Accounts Receivable Aging View
CREATE OR REPLACE VIEW vw_ar_aging AS
SELECT
  c.id AS customer_id,
  c.name AS customer_name,
  i.id AS invoice_id,
  i.invoice_number,
  i.total_amount,
  i.total_amount - COALESCE(p.total_paid, 0) AS outstanding,
  i.due_date,
  CASE
    WHEN i.due_date < CURRENT_DATE - 90 THEN '90+ Days'
    WHEN i.due_date < CURRENT_DATE - 60 THEN '60-90 Days'
    WHEN i.due_date < CURRENT_DATE - 30 THEN '30-60 Days'
    WHEN i.due_date < CURRENT_DATE THEN '1-30 Days'
    ELSE 'Not Due'
  END AS aging_bucket,
  CURRENT_DATE - i.due_date AS days_overdue
FROM customers c
JOIN invoices i ON i.customer_id = c.id AND i.payment_status != 'paid'
LEFT JOIN (
  SELECT invoice_id, SUM(amount) AS total_paid
  FROM payments GROUP BY invoice_id
) p ON p.invoice_id = i.id
WHERE i.status = 'confirmed'
ORDER BY days_overdue DESC NULLS LAST;

-- Budget vs Actual Monitoring View
CREATE OR REPLACE VIEW vw_budget_monitoring AS
SELECT
  b.id AS budget_id,
  b.name AS budget_name,
  b.budget_type,
  bl.account_id,
  coa.name AS account_name,
  bl.annual_amount AS budgeted,
  COALESCE(SUM(ji.debit), 0) AS actual_spent,
  (bl.annual_amount - COALESCE(SUM(ji.debit), 0)) AS remaining,
  CASE
    WHEN bl.annual_amount > 0
    THEN ROUND((COALESCE(SUM(ji.debit), 0) / bl.annual_amount * 100)::numeric, 2)
    ELSE 0
  END AS utilization_pct,
  CASE
    WHEN COALESCE(SUM(ji.debit), 0) > bl.annual_amount THEN 'OVERSPENT'
    WHEN COALESCE(SUM(ji.debit), 0) >= bl.annual_amount * 0.95 THEN 'CRITICAL'
    WHEN COALESCE(SUM(ji.debit), 0) >= bl.annual_amount * 0.80 THEN 'WARNING'
    ELSE 'NORMAL'
  END AS alert_status
FROM budgets b
JOIN budget_lines bl ON bl.budget_id = b.id
JOIN chart_of_accounts coa ON coa.id = bl.account_id
LEFT JOIN journal_items ji ON ji.account_id = bl.account_id
LEFT JOIN journal_entries je ON je.id = ji.journal_entry_id
  AND je.organization_id = b.organization_id
  AND je.is_posted = true
GROUP BY b.id, b.name, b.budget_type, bl.account_id, coa.name, bl.annual_amount;

-- Cooperative Loan Portfolio View
CREATE OR REPLACE VIEW vw_coop_loan_portfolio AS
SELECT
  l.id AS loan_id,
  l.loan_number,
  m.name AS member_name,
  l.amount AS original_amount,
  l.outstanding_balance,
  l.interest_rate,
  l.status,
  l.disbursed_date,
  COUNT(lr.id) AS installments_paid,
  SUM(CASE WHEN lr.status = 'overdue' THEN 1 ELSE 0 END) AS overdue_installments,
  SUM(CASE WHEN lr.status = 'overdue' THEN lr.total_amount ELSE 0 END) AS overdue_amount
FROM loans l
JOIN coop_members m ON m.id = l.member_id
LEFT JOIN loan_repayments lr ON lr.loan_id = l.id
WHERE l.status IN ('active', 'disbursed')
GROUP BY l.id, l.loan_number, m.name, l.amount, l.outstanding_balance, l.interest_rate, l.status, l.disbursed_date;


-- ============================================================================
-- PART 9: TRIGGER INSTALLATION
-- ============================================================================

-- Auto-update timestamps
CREATE TRIGGER trg_organizations_updated_at
  BEFORE UPDATE ON organizations FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER trg_branches_updated_at
  BEFORE UPDATE ON branches FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER trg_products_updated_at
  BEFORE UPDATE ON products FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER trg_invoices_updated_at
  BEFORE UPDATE ON invoices FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER trg_fixed_assets_updated_at
  BEFORE UPDATE ON fixed_assets FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- Auto-assign entry numbers
CREATE TRIGGER trg_journal_assign_number
  BEFORE INSERT ON journal_entries
  FOR EACH ROW EXECUTE FUNCTION auto_assign_entry_number();

-- Auto-assign invoice numbers
CREATE OR REPLACE FUNCTION trg_generate_invoice_number()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.invoice_number IS NULL THEN
    NEW.invoice_number := generate_invoice_number(NEW.organization_id, NEW.fiscal_year_id);
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_invoice_assign_number
  BEFORE INSERT ON invoices
  FOR EACH ROW
  EXECUTE FUNCTION trg_generate_invoice_number();

-- Validate journal balance on item insert/update/delete
CREATE CONSTRAINT TRIGGER trg_validate_journal_balance
  AFTER INSERT OR UPDATE OR DELETE ON journal_items
  DEFERRABLE INITIALLY DEFERRED
  FOR EACH ROW EXECUTE FUNCTION validate_journal_balance();

-- Auto-post accounting on invoice confirm
CREATE TRIGGER trg_invoice_auto_accounting
  AFTER UPDATE OF status ON invoices
  FOR EACH ROW
  WHEN (NEW.status = 'confirmed' AND OLD.status = 'draft')
  EXECUTE FUNCTION auto_post_invoice_accounting();

-- Calculate VAT on invoice items
CREATE TRIGGER trg_invoice_item_vat
  BEFORE INSERT OR UPDATE ON invoice_items
  FOR EACH ROW EXECUTE FUNCTION calculate_item_vat();

-- Check reorder level after stock movement
CREATE TRIGGER trg_stock_reorder_check
  AFTER INSERT ON stock_movements
  FOR EACH ROW EXECUTE FUNCTION check_reorder_level();


-- ============================================================================
-- PART 10: ROW LEVEL SECURITY (RLS)
-- ============================================================================

-- Enable RLS on all tenant-scoped tables
ALTER TABLE organizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE branches ENABLE ROW LEVEL SECURITY;
ALTER TABLE chart_of_accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE journal_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE journal_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE invoices ENABLE ROW LEVEL SECURITY;
ALTER TABLE invoice_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE warehouses ENABLE ROW LEVEL SECURITY;
ALTER TABLE stock_movements ENABLE ROW LEVEL SECURITY;
ALTER TABLE fixed_assets ENABLE ROW LEVEL SECURITY;
ALTER TABLE employees ENABLE ROW LEVEL SECURITY;
ALTER TABLE loans ENABLE ROW LEVEL SECURITY;
ALTER TABLE budgets ENABLE ROW LEVEL SECURITY;
ALTER TABLE vat_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE tds_transactions ENABLE ROW LEVEL SECURITY;

-- Organization isolation policy (applies to all tables)
CREATE POLICY org_isolation_select ON organizations
  FOR SELECT USING (
    id IN (SELECT organization_id FROM org_members WHERE user_id = auth.uid())
  );

CREATE POLICY org_isolation_insert ON organizations
  FOR INSERT WITH CHECK (true);

CREATE POLICY org_isolation_update ON organizations
  FOR UPDATE USING (
    id IN (SELECT organization_id FROM org_members WHERE user_id = auth.uid())
  );

-- Generic tenant isolation (for all non-org tables with organization_id)
-- Applied via function to avoid repetition
-- Usage: SELECT set_tenant_policy('chart_of_accounts');
CREATE OR REPLACE FUNCTION set_tenant_policy(table_name TEXT)
RETURNS VOID AS $$
BEGIN
  EXECUTE format(
    'CREATE POLICY tenant_isolation_select ON %I FOR SELECT USING (
      organization_id IN (SELECT organization_id FROM org_members WHERE user_id = auth.uid())
    );', table_name
  );
  EXECUTE format(
    'CREATE POLICY tenant_isolation_insert ON %I FOR INSERT WITH CHECK (
      organization_id IN (SELECT organization_id FROM org_members WHERE user_id = auth.uid())
    );', table_name
  );
  EXECUTE format(
    'CREATE POLICY tenant_isolation_update ON %I FOR UPDATE USING (
      organization_id IN (SELECT organization_id FROM org_members WHERE user_id = auth.uid())
    );', table_name
  );
  EXECUTE format(
    'CREATE POLICY tenant_isolation_delete ON %I FOR DELETE USING (
      organization_id IN (SELECT organization_id FROM org_members WHERE user_id = auth.uid() AND role IN (''super_admin'', ''owner''))
    );', table_name
  );
END;
$$ LANGUAGE plpgsql;


-- ============================================================================
-- PART 11: AUDIT TRAIL (Immutable)
-- ============================================================================

-- Audit trigger: log all sensitive changes
CREATE OR REPLACE FUNCTION audit_trigger_function()
RETURNS TRIGGER AS $$
DECLARE
  audit_data JSONB;
  changed_fields JSONB := '[]'::JSONB;
  key TEXT;
  old_val TEXT;
  new_val TEXT;
BEGIN
  -- Build old_value snapshot
  IF TG_OP IN ('UPDATE', 'DELETE') THEN
    audit_data := row_to_json(OLD)::JSONB;
  END IF;

  -- Build new_value snapshot
  IF TG_OP IN ('INSERT', 'UPDATE') THEN
    audit_data := row_to_json(NEW)::JSONB;
  END IF;

  -- Track changed fields (for UPDATE only)
  IF TG_OP = 'UPDATE' THEN
    FOR key IN SELECT jsonb_object_keys(row_to_json(NEW)::JSONB) LOOP
      old_val := COALESCE(OLD[key]::TEXT, '');
      new_val := COALESCE(NEW[key]::TEXT, '');
      IF old_val != new_val THEN
        changed_fields := changed_fields || jsonb_build_object(
          'field', key,
          'old', old_val,
          'new', new_val
        );
      END IF;
    END LOOP;
  END IF;

  INSERT INTO audit_logs (
    user_id, organization_id, action_type, module, record_id,
    old_value, new_value, ip_address, user_agent, session_id, reason
  ) VALUES (
    COALESCE(auth.uid(), '00000000-0000-0000-0000-000000000000'),
    COALESCE(NEW.organization_id, OLD.organization_id),
    TG_OP || '_' || UPPER(TG_TABLE_NAME),
    TG_TABLE_NAME,
    COALESCE(NEW.id::TEXT, OLD.id::TEXT),
    CASE WHEN TG_OP = 'UPDATE' THEN changed_fields ELSE row_to_json(OLD)::JSONB END,
    row_to_json(NEW)::JSONB,
    inet_client_addr(),
    current_setting('request.headers')::JSONB ->> 'user-agent',
    current_setting('request.jwt.claims')::JSONB ->> 'session_id',
    CASE WHEN TG_OP IN ('UPDATE', 'DELETE') THEN current_setting('app.reason', true) ELSE NULL END
  );

  RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Apply audit triggers to critical tables
CREATE TRIGGER trg_audit_journal_entries
  AFTER INSERT OR UPDATE OR DELETE ON journal_entries
  FOR EACH ROW EXECUTE FUNCTION audit_trigger_function();

CREATE TRIGGER trg_audit_invoices
  AFTER INSERT OR UPDATE OR DELETE ON invoices
  FOR EACH ROW EXECUTE FUNCTION audit_trigger_function();

CREATE TRIGGER trg_audit_stock_movements
  AFTER INSERT OR UPDATE OR DELETE ON stock_movements
  FOR EACH ROW EXECUTE FUNCTION audit_trigger_function();

CREATE TRIGGER trg_audit_fixed_assets
  AFTER INSERT OR UPDATE OR DELETE ON fixed_assets
  FOR EACH ROW EXECUTE FUNCTION audit_trigger_function();


-- ============================================================================
-- PART 12: CONFIGURATION DATA
-- ============================================================================

-- TDS rates configuration table
CREATE TABLE IF NOT EXISTS tds_configuration (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category TEXT NOT NULL UNIQUE,
  rate NUMERIC NOT NULL,
  threshold NUMERIC DEFAULT 0,
  form TEXT,
  description TEXT,
  is_active BOOLEAN DEFAULT true
);

INSERT INTO tds_configuration (category, rate, threshold, form, description) VALUES
  ('salary', 0, 0, 'Form 29', 'Slab based, annualized monthly deduction'),
  ('rent', 0.10, 2500, 'Form 26', 'Residential/commercial property rent'),
  ('contract', 0.015, 0, 'Form 26', 'Construction, service contracts'),
  ('commission', 0.10, 0, 'Form 26', 'Agent commissions'),
  ('dividend', 0.05, 0, 'Form 29', 'Dividend payments'),
  ('interest', 0.05, 0, 'Form 26', 'Bank interest, loan interest'),
  ('royalty', 0.15, 0, 'Form 26', 'IP, license fees'),
  ('meeting_allowance', 0.15, 3000, 'Form 26', 'Board meeting sitting fees')
ON CONFLICT (category) DO NOTHING;

-- Default Chart of Accounts
CREATE TABLE IF NOT EXISTS coa_defaults (
  code TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  name_ne TEXT,
  type TEXT NOT NULL,
  normal_balance TEXT NOT NULL,
  is_system BOOLEAN DEFAULT true
);

INSERT INTO coa_defaults (code, name, name_ne, type, normal_balance) VALUES
  ('1101', 'Cash in Hand', 'हातमा नगद', 'asset', 'debit'),
  ('1102', 'Bank Account', 'बैंक खाता', 'asset', 'debit'),
  ('1103', 'Accounts Receivable', 'प्राप्त खाता', 'asset', 'debit'),
  ('1104', 'Inventory', 'मौज्दात', 'asset', 'debit'),
  ('1105', 'Prepaid Expenses', 'पूर्वभुक्तानी खर्च', 'asset', 'debit'),
  ('1201', 'Fixed Assets at Cost', 'स्थिर सम्पत्ति लागत', 'asset', 'debit'),
  ('1202', 'Accumulated Depreciation', 'जम्मा ह्रासकट्टी', 'asset', 'credit'),
  ('2101', 'Accounts Payable', 'भुक्तानीयोग्य खाता', 'liability', 'credit'),
  ('2102', 'VAT Payable', 'भ्याट भुक्तानीयोग्य', 'liability', 'credit'),
  ('2103', 'TDS Payable', 'टिडिएस भुक्तानीयोग्य', 'liability', 'credit'),
  ('2104', 'Accrued Expenses', 'संचित खर्च', 'liability', 'credit'),
  ('2201', 'Long Term Loans', 'दीर्घकालीन ऋण', 'liability', 'credit'),
  ('3101', 'Share Capital', 'सेयर पूँजी', 'equity', 'credit'),
  ('3102', 'Retained Earnings', 'जम्मा भएको मुनाफा', 'equity', 'credit'),
  ('4101', 'Sales Revenue', 'बिक्री आम्दानी', 'income', 'credit'),
  ('4102', 'Service Income', 'सेवा आम्दानी', 'income', 'credit'),
  ('5101', 'Cost of Goods Sold', 'बिक्रीको लागत', 'expense', 'debit'),
  ('5201', 'Salary Expenses', 'तलब खर्च', 'expense', 'debit'),
  ('5202', 'Rent Expenses', 'भाडा खर्च', 'expense', 'debit'),
  ('5203', 'Depreciation', 'ह्रासकट्टी', 'expense', 'debit')
ON CONFLICT (code) DO NOTHING;
