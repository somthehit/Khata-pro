import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { db } from "@/lib/db";
import { organizations, orgMembers, orgSettings, fiscalYears } from "@/lib/db/schema/organization";
import { chartOfAccounts } from "@/lib/db/schema/accounting";
import { CHART_OF_ACCOUNTS_GROUPS } from "@/lib/constants/coa";
import { adToBs, getBsFiscalYear, getBsFiscalYearRange, toNepaliFiscalYearRange, formatBsDate } from "@/lib/utils/date";

function getCurrentFiscalYear(format: "BS" | "AD", now: Date = new Date()) {
  if (format === "BS") {
    const bs = adToBs(now.getFullYear(), now.getMonth() + 1, now.getDate());
    if (!bs) {
      const month = now.getMonth() + 1;
      const day = now.getDate();
      const adYear = now.getFullYear();
      const bsYear = month < 4 || (month === 4 && day < 13) ? adYear + 56 : adYear + 57;
      const nextBsYear = bsYear + 1;
      return {
        label: `${bsYear}/${nextBsYear.toString().slice(2)}`,
        bsYear,
        startDate: `${bsYear}/04/01`,
        endDate: `${nextBsYear}/03/31`,
      };
    }
    const fyYear = getBsFiscalYear(bs);
    const range = getBsFiscalYearRange(fyYear);
    return {
      label: toNepaliFiscalYearRange(fyYear),
      bsYear: fyYear,
      startDate: formatBsDate(range.start),
      endDate: formatBsDate(range.end),
    };
  } else {
    const adYear = now.getFullYear();
    return {
      label: `${adYear}`,
      bsYear: adYear + 57,
      startDate: `${adYear}/01/01`,
      endDate: `${adYear}/12/31`,
    };
  }
}

const DEFAULT_ACCOUNTS = CHART_OF_ACCOUNTS_GROUPS.flatMap(group => [
  { code: group.code, name: group.name, nameNe: group.nameNe, type: group.name.toLowerCase(), normalBalance: group.normalBalance },
  ...group.subGroups.map(sub => ({
    code: sub.code, name: sub.name, nameNe: sub.nameNe, type: group.name.toLowerCase(), normalBalance: sub.normalBalance
  }))
]);

export async function POST(request: Request) {
  try {
    const supabase = await createServerSupabaseClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { orgName, pan, orgType, phone, address, province, district, municipality, preferences } = body;

    if (!orgName) {
      return NextResponse.json({ error: "Organization name is required" }, { status: 400 });
    }

    // Generate Slug
    const baseSlug = orgName.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
    const slug = `${baseSlug}-${Math.random().toString(36).substring(2, 6)}`;

    // 1. Create organization
    const [org] = await db
      .insert(organizations)
      .values({
        name: orgName,
        slug,
        pan: pan || null,
        phone: phone || null,
        address: address || null,
        email: user.email,
        settings: { 
          organizationType: orgType || "proprietorship",
          province,
          district,
          municipality
        },
      })
      .returning();

    // 2. Create org member (owner)
    await db.insert(orgMembers).values({
      organizationId: org.id,
      userId: user.id,
      role: "owner",
    });

    // 3. Create org settings
    await db.insert(orgSettings).values({
      organizationId: org.id,
      language: "np",
      timezone: "Asia/Kathmandu",
      dateFormat: preferences?.fiscalYearFormat || "BS",
      currency: preferences?.defaultCurrency || "NPR",
      inventoryMethod: "fifo",
    });

    // 4. Seed chart of accounts
    if (DEFAULT_ACCOUNTS.length > 0) {
      await db.insert(chartOfAccounts).values(
        DEFAULT_ACCOUNTS.map((acc) => ({
          organizationId: org.id,
          code: acc.code,
          name: acc.name,
          nameNe: acc.nameNe,
          type: acc.type,
          normalBalance: acc.normalBalance,
          level: acc.code.length === 1 ? 1 : 2,
          isSystem: true,
        })),
      );
    }

    // 5. Create current fiscal year
    const fy = getCurrentFiscalYear(preferences?.fiscalYearFormat || "BS");
    await db.insert(fiscalYears).values({
      organizationId: org.id,
      label: fy.label,
      bsYear: fy.bsYear,
      startDate: fy.startDate,
      endDate: fy.endDate,
      isActive: true,
    });

    return NextResponse.json({
      success: true,
      organization: { id: org.id, name: orgName, slug },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Internal server error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
