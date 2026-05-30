export const DASHBOARD = {
  executiveDashboard: { en: "Executive Dashboard", np: "कार्यकारी ड्यासबोर्ड" },
  financialOverview: { en: "Financial Overview", np: "वित्तीय सिंहावलोकन" },
  exportPdf: { en: "Export PDF", np: "पीडीएफ निर्यात गर्नुहोस्" },
  syncIrd: { en: "Sync IRD", np: "आइआरडी सिङ्क गर्नुहोस्" },
} as const;

export const KPI = {
  totalSales: { en: "Total Sales (NPR)", np: "कुल बिक्री (एनपिआर)" },
  vatPayable: { en: "VAT Payable", np: "भ्याट भुक्तानीयोग्य" },
  overdueEmi: { en: "Overdue EMI (Coop)", np: "अतिदेय ईएमआई (सहकारी)" },
  totalAssets: { en: "Total Assets", np: "कुल सम्पत्ति" },
  dueInDays: { en: "Due in", np: "बाँकी दिन" },
  accounts: { en: "Accounts", np: "खाताहरू" },
} as const;

export const CHART = {
  revenueVsExpense: { en: "Revenue vs Expense", np: "आम्दानी बनाम खर्च" },
  revenue: { en: "Revenue", np: "आम्दानी" },
  expenses: { en: "Expenses", np: "खर्च" },
} as const;

export const TAX = {
  taxDeadlines: { en: "Tax Deadlines", np: "कर म्याद" },
  vat09Filing: { en: "VAT-09 Filing", np: "भ्याट-०९ दाखिला" },
  monthlyTds: { en: "Monthly TDS (15%)", np: "मासिक टिडिएस (१५%)" },
  critical: { en: "CRITICAL", np: "गम्भीर" },
  urgent: { en: "URGENT", np: "अत्यावश्यक" },
  pendingVerification: { en: "Pending Verification", np: "पुष्टि पर्खाइमा" },
  calculationPhase: { en: "Calculation Phase", np: "गणना चरण" },
  deadline: { en: "Deadline", np: "म्याद" },
  status: { en: "Status", np: "स्थिति" },
} as const;

export const TABLE = {
  dateBs: { en: "Date (BS)", np: "मिति (बीएस)" },
  voucherNo: { en: "Voucher No.", np: "भाउचर नं." },
  particulars: { en: "Particulars", np: "विवरण" },
  accountHead: { en: "Account Head", np: "खाता शीर्षक" },
  debit: { en: "Debit (NPR)", np: "डेबिट (एनपिआर)" },
  credit: { en: "Credit (NPR)", np: "क्रेडिट (एनपिआर)" },
  action: { en: "Action", np: "कार्य" },
  searchEntries: { en: "Search entries...", np: "प्रविष्टिहरू खोज्नुहोस्..." },
  viewAll: { en: "View All Transactions", np: "सबै कारोबार हेर्नुहोस्" },
} as const;

export const EMPTY = {
  noEntries: { en: "No journal entries yet", np: "अहिलेसम्म कुनै जर्नल प्रविष्टि छैन" },
  startRecording: { en: "Start by recording your first transaction", np: "पहिलो कारोबार रेकर्ड गरेर सुरु गर्नुहोस्" },
  loading: { en: "Loading...", np: "लोड हुँदै..." },
} as const;

export const NAV = {
  dashboard: { en: "Dashboard", np: "ड्यासबोर्ड" },
  accounting: { en: "Accounting", np: "लेखा" },
  journalEntry: { en: "Journal Entry", np: "जर्नल प्रविष्टि" },
  ledger: { en: "Ledger", np: "लेजर" },
  trialBalance: { en: "Trial Balance", np: "परीक्षण मौज्दात" },
  invoices: { en: "Invoices", np: "इनभ्वाइस" },
  pos: { en: "POS", np: "पीओएस" },
  customers: { en: "Customers", np: "ग्राहकहरू" },
  products: { en: "Products", np: "उत्पादनहरू" },
  warehouses: { en: "Warehouses", np: "गोदामहरू" },
  stockMovement: { en: "Stock Movement", np: "स्टक आवागमन" },
  bomProduction: { en: "BOM & Production", np: "बीओएम र उत्पादन" },
  vatReturns: { en: "VAT Returns", np: "भ्याट रिटर्न" },
  tds: { en: "TDS", np: "टिडिएस" },
  budget: { en: "Budget", np: "बजेट" },
  payroll: { en: "Payroll", np: "पेरोल" },
  cooperative: { en: "Cooperative", np: "सहकारी" },
  reports: { en: "Reports", np: "रिपोर्टहरू" },
  assets: { en: "Assets", np: "सम्पत्तिहरू" },
  settings: { en: "Settings", np: "सेटिङ्हरू" },
  daybook: { en: "Daybook", np: "दैनिक पुस्तिका" },
  chartOfAccounts: { en: "Chart of Accounts", np: "खाता संरचना" },
  creditNotes: { en: "Credit Notes", np: "क्रेडिट नोट" },
  members: { en: "Members", np: "सदस्यहरू" },
  loans: { en: "Loans", np: "ऋणहरू" },
  savings: { en: "Savings", np: "बचत" },
} as const;

export const HEADER = {
  searchAnything: { en: "Search anything...", np: "जे पनि खोज्नुहोस्..." },
  signOut: { en: "Sign Out", np: "साइन आउट" },
  settings: { en: "Settings", np: "सेटिङ्हरू" },
  fy: { en: "FY", np: "आव" },
} as const;

export const QUICK_ACTIONS = {
  newInvoice: { en: "New Invoice", np: "नयाँ इनभ्वाइस" },
  journalEntry: { en: "Journal Entry", np: "जर्नल प्रविष्टि" },
  addProduct: { en: "Add Product", np: "उत्पादन थप्नुहोस्" },
  runPayroll: { en: "Run Payroll", np: "पेरोल चलाउनुहोस्" },
} as const;

export const MONTHS = {
  baishakh: { en: "Baishakh", np: "बैशाख" },
  jestha: { en: "Jestha", np: "जेठ" },
  ashar: { en: "Ashar", np: "असार" },
  shrawan: { en: "Shrawan", np: "साउन" },
  bhadra: { en: "Bhadra", np: "भदौ" },
  ashwin: { en: "Ashwin", np: "असोज" },
  kartik: { en: "Kartik", np: "कात्तिक" },
  mangsir: { en: "Mangsir", np: "मंसिर" },
  poush: { en: "Poush", np: "पुष" },
  magh: { en: "Magh", np: "माघ" },
  falgun: { en: "Falgun", np: "फागुन" },
  chaitra: { en: "Chaitra", np: "चैत" },
} as const;

export const MONTH_LIST: { en: string; np: string }[] = [
  MONTHS.baishakh, MONTHS.jestha, MONTHS.ashar, MONTHS.shrawan,
  MONTHS.bhadra, MONTHS.ashwin, MONTHS.kartik, MONTHS.mangsir,
  MONTHS.poush, MONTHS.magh, MONTHS.falgun, MONTHS.chaitra,
];

export const MODULES = {
  overview: { en: "Overview", np: "सिंहावलोकन" },
  salesBilling: { en: "Sales & Billing", np: "बिक्री र बिलिङ" },
  purchases: { en: "Purchases", np: "खरिद" },
  inventory: { en: "Inventory", np: "मौज्दात" },
  taxes: { en: "Taxes", np: "कर" },
  payroll: { en: "Payroll", np: "पेरोल" },
  cooperative: { en: "Cooperative", np: "सहकारी" },
  reports: { en: "Reports", np: "रिपोर्टहरू" },
  assets: { en: "Assets", np: "सम्पत्तिहरू" },
  settings: { en: "Settings", np: "सेटिङ्हरू" },
} as const;
