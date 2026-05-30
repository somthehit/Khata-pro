import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { db } from "@/lib/db";
import { customers, invoices, payments } from "@/lib/db/schema/invoice";
import { orgMembers } from "@/lib/db/schema/organization";
import { eq, and, desc, inArray } from "drizzle-orm";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const supabase = await createServerSupabaseClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const [member] = await db
      .select({ orgId: orgMembers.organizationId })
      .from(orgMembers)
      .where(and(eq(orgMembers.userId, user.id), eq(orgMembers.isActive, true)))
      .limit(1);

    if (!member) {
      return NextResponse.json({ error: "No organization found" }, { status: 404 });
    }

    const { id } = await params;

    const [customer] = await db
      .select()
      .from(customers)
      .where(and(eq(customers.id, id), eq(customers.organizationId, member.orgId)))
      .limit(1);

    if (!customer) {
      return NextResponse.json({ error: "Customer not found" }, { status: 404 });
    }

    const customerInvoices = await db
      .select()
      .from(invoices)
      .where(and(eq(invoices.customerId, id), eq(invoices.organizationId, member.orgId)))
      .orderBy(desc(invoices.invoiceDateAd));

    const invoiceIds = customerInvoices.map((inv) => inv.id);

    const customerPayments = invoiceIds.length > 0
      ? await db
          .select()
          .from(payments)
          .where(inArray(payments.invoiceId, invoiceIds))
          .orderBy(desc(payments.paymentDate))
      : [];

    const totalInvoiced = customerInvoices.reduce(
      (sum, inv) => sum + Number(inv.totalAmount), 0,
    );
    const totalPaid = customerPayments.reduce(
      (sum, p) => sum + Number(p.amount), 0,
    );
    const outstanding = totalInvoiced - totalPaid;
    const invoiceCount = customerInvoices.length;
    const paidCount = customerInvoices.filter((inv) => inv.paymentStatus === "paid").length;

    return NextResponse.json({
      customer,
      invoices: customerInvoices,
      payments: customerPayments,
      stats: {
        totalInvoiced,
        totalPaid,
        outstanding,
        invoiceCount,
        paidCount,
      },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Internal server error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
