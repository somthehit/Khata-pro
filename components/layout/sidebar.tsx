"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { useOrganizationStore } from "@/lib/stores";
import { useLanguage } from "@/lib/utils/language";
import { APP_NAME, APP_NAME_NE } from "@/lib/constants";
import {
  LayoutDashboard,
  BookOpen,
  Receipt,
  ShoppingCart,
  Package,
  Calculator,
  PiggyBank,
  Users,
  BarChart3,
  Building2,
  Settings,
  ChevronLeft,
  ChevronRight,
  FileText,
  Warehouse,
  HandCoins,
  ScrollText,
  LucideIcon,
} from "lucide-react";

interface NavItem {
  label: string;
  labelNe: string;
  href: string;
  icon: LucideIcon;
  module: string;
}

const navItems: NavItem[] = [
  { label: "Dashboard", labelNe: "ड्यासबोर्ड", href: "/overview", icon: LayoutDashboard, module: "dashboard" },
  { label: "Journal Entry", labelNe: "जर्नल प्रविष्टि", href: "/accounting/journal", icon: BookOpen, module: "accounting" },
  { label: "Ledger", labelNe: "लेजर", href: "/accounting/ledger", icon: ScrollText, module: "accounting" },
  { label: "Trial Balance", labelNe: "परीक्षण मौज्दात", href: "/accounting/trial-balance", icon: Calculator, module: "accounting" },
  { label: "Chart of Accounts", labelNe: "खाता संरचना", href: "/accounting/coa", icon: BookOpen, module: "accounting" },
  { label: "Invoices", labelNe: "इनभ्वाइस", href: "/sales/invoices", icon: Receipt, module: "sales" },
  { label: "POS", labelNe: "पीओएस", href: "/sales/pos", icon: ShoppingCart, module: "sales" },
  { label: "Customers", labelNe: "ग्राहकहरू", href: "/sales/customers", icon: Users, module: "sales" },
  { label: "Products", labelNe: "उत्पादनहरू", href: "/inventory/products", icon: Package, module: "inventory" },
  { label: "Warehouses", labelNe: "गोदामहरू", href: "/inventory/warehouses", icon: Warehouse, module: "inventory" },
  { label: "Stock Movement", labelNe: "स्टक आवागमन", href: "/inventory/stock-movements", icon: Package, module: "inventory" },
  { label: "BOM & Production", labelNe: "बीओएम र उत्पादन", href: "/inventory/bom", icon: Building2, module: "inventory" },
  { label: "VAT Returns", labelNe: "भ्याट रिटर्न", href: "/taxes/vat", icon: FileText, module: "taxes" },
  { label: "TDS", labelNe: "टिडिएस", href: "/taxes/tds", icon: Calculator, module: "taxes" },
  { label: "Budget", labelNe: "बजेट", href: "/budget", icon: PiggyBank, module: "budget" },
  { label: "Payroll", labelNe: "पेरोल", href: "/payroll/employees", icon: Users, module: "payroll" },
  { label: "Cooperative", labelNe: "सहकारी", href: "/cooperative/members", icon: HandCoins, module: "cooperative" },
  { label: "Reports", labelNe: "रिपोर्टहरू", href: "/reports", icon: BarChart3, module: "reports" },
  { label: "Assets", labelNe: "सम्पत्तिहरू", href: "/assets", icon: Building2, module: "assets" },
  { label: "Settings", labelNe: "सेटिङ्हरू", href: "/settings", icon: Settings, module: "settings" },
];

const moduleGroups: Record<string, { label: string; labelNe: string }> = {
  dashboard: { label: "Overview", labelNe: "सिंहावलोकन" },
  accounting: { label: "Accounting", labelNe: "लेखा" },
  sales: { label: "Sales & Billing", labelNe: "बिक्री र बिलिङ" },
  inventory: { label: "Inventory", labelNe: "मौज्दात" },
  taxes: { label: "Taxes", labelNe: "कर" },
  budget: { label: "Budget", labelNe: "बजेट" },
  payroll: { label: "Payroll", labelNe: "पेरोल" },
  cooperative: { label: "Cooperative", labelNe: "सहकारी" },
  reports: { label: "Reports", labelNe: "रिपोर्टहरू" },
  assets: { label: "Assets", labelNe: "सम्पत्तिहरू" },
  settings: { label: "Settings", labelNe: "सेटिङ्हरू" },
};

export function Sidebar() {
  const pathname = usePathname();
  const { sidebarOpen, toggleSidebar } = useOrganizationStore();
  const { t } = useLanguage();
  const currentModule = navItems.find(
    (item) => item.href !== "/" && pathname.startsWith(item.href),
  )?.module ?? "dashboard";

  const grouped = navItems.reduce(
    (acc, item) => {
      if (!acc[item.module]) acc[item.module] = [];
      acc[item.module].push(item);
      return acc;
    },
    {} as Record<string, NavItem[]>,
  );

  return (
    <aside
      className={cn(
        "fixed left-0 top-0 z-30 flex h-full flex-col border-r bg-card transition-all duration-300",
        sidebarOpen ? "w-60" : "w-16",
      )}
    >
      {/* Logo */}
      <div className="flex h-14 items-center border-b px-4">
        <Link href="/" className="flex items-center gap-2 overflow-hidden">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-primary text-sm font-bold text-primary-foreground">
            KP
          </div>
          <div className={cn("overflow-hidden transition-all", !sidebarOpen && "w-0")}>
            <p className="text-sm font-semibold leading-tight">{APP_NAME}</p>
            <p className="text-[10px] leading-tight text-muted-foreground">{APP_NAME_NE}</p>
          </div>
        </Link>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-2 py-4 scrollbar-thin">
        {Object.entries(grouped).map(([module, items]) => {
          const group = moduleGroups[module];
          const isActive = currentModule === module;

          return (
            <div key={module} className="mb-3">
              {sidebarOpen && group && (
                <p
                  className={cn(
                    "mb-1 px-2 text-[10px] font-semibold uppercase tracking-wider",
                    isActive ? "text-accent" : "text-muted-foreground",
                  )}
                >
                  {t(group.label, group.labelNe)}
                </p>
              )}
              <ul className="space-y-0.5">
                {items.map((item) => {
                  const isSelected = pathname === item.href;
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        className={cn(
                          "flex items-center gap-3 rounded-md px-2 py-1.5 text-sm transition-colors",
                          isSelected
                            ? "bg-accent/10 text-accent font-medium"
                            : "text-muted-foreground hover:bg-secondary hover:text-foreground",
                        )}
                        title={sidebarOpen ? undefined : item.label}
                      >
                        <item.icon className="h-4 w-4 shrink-0" />
                        <span
                          className={cn(
                            "overflow-hidden whitespace-nowrap transition-all",
                            !sidebarOpen && "w-0 opacity-0",
                          )}
                        >
                          {t(item.label, item.labelNe)}
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
      </nav>

      {/* Collapse toggle */}
      <div className="border-t p-2">
        <Button
          variant="ghost"
          size="sm"
          className="w-full justify-center"
          onClick={toggleSidebar}
        >
          {sidebarOpen ? (
            <ChevronLeft className="h-4 w-4" />
          ) : (
            <ChevronRight className="h-4 w-4" />
          )}
        </Button>
      </div>
    </aside>
  );
}
