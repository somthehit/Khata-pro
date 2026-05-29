import {
  LayoutDashboard,
  BookOpen,
  Receipt,
  ShoppingCart,
  Package,
  Percent,
  Wallet,
  Users,
  Building2,
  FileText,
  Settings,
  DollarSign,
  type LucideIcon,
} from "lucide-react";

export interface NavItem {
  title: string;
  titleNe: string;
  href: string;
  icon: LucideIcon;
  children?: NavItem[];
}

export const navItems: NavItem[] = [
  {
    title: "Dashboard",
    titleNe: "ड्यासबोर्ड",
    href: "/(dashboard)",
    icon: LayoutDashboard,
  },
  {
    title: "Accounting",
    titleNe: "लेखा",
    href: "/(dashboard)/accounting",
    icon: BookOpen,
    children: [
      { title: "Journal Entry", titleNe: "जर्नल प्रविष्टि", href: "/(dashboard)/accounting/journal", icon: BookOpen },
      { title: "Ledger", titleNe: "खाता", href: "/(dashboard)/accounting/ledger", icon: BookOpen },
      { title: "Trial Balance", titleNe: "परीक्षण सन्तुलन", href: "/(dashboard)/accounting/trial-balance", icon: BookOpen },
      { title: "Daybook", titleNe: "दैनिक पुस्तिका", href: "/(dashboard)/accounting/daybook", icon: BookOpen },
      { title: "Chart of Accounts", titleNe: "खाता संरचना", href: "/(dashboard)/accounting/coa", icon: BookOpen },
    ],
  },
  {
    title: "Sales & Billing",
    titleNe: "बिक्री र बिलिङ",
    href: "/(dashboard)/sales",
    icon: Receipt,
    children: [
      { title: "Invoices", titleNe: "बीजकहरू", href: "/(dashboard)/sales/invoices", icon: Receipt },
      { title: "POS", titleNe: "पीओएस", href: "/(dashboard)/sales/pos", icon: ShoppingCart },
      { title: "Customers", titleNe: "ग्राहकहरू", href: "/(dashboard)/sales/customers", icon: Users },
      { title: "Credit Notes", titleNe: "क्रेडिट नोट", href: "/(dashboard)/sales/credit-notes", icon: FileText },
    ],
  },
  {
    title: "Purchases",
    titleNe: "खरिद",
    href: "/(dashboard)/purchases",
    icon: ShoppingCart,
    children: [
      { title: "Purchase Orders", titleNe: "खरिद आदेश", href: "/(dashboard)/purchases/purchase-orders", icon: ShoppingCart },
      { title: "Vendor Bills", titleNe: "विक्रेता बिल", href: "/(dashboard)/purchases/vendor-bills", icon: FileText },
      { title: "Vendors", titleNe: "विक्रेताहरू", href: "/(dashboard)/purchases/vendors", icon: Users },
    ],
  },
  {
    title: "Inventory",
    titleNe: "मौज्दात",
    href: "/(dashboard)/inventory",
    icon: Package,
    children: [
      { title: "Products", titleNe: "उत्पादनहरू", href: "/(dashboard)/inventory/products", icon: Package },
      { title: "Warehouses", titleNe: "गोदामहरू", href: "/(dashboard)/inventory/warehouses", icon: Building2 },
      { title: "Stock Movements", titleNe: "स्टक चाल", href: "/(dashboard)/inventory/stock-movements", icon: Package },
      { title: "BOM", titleNe: "बीओएम", href: "/(dashboard)/inventory/bom", icon: Package },
      { title: "Production", titleNe: "उत्पादन", href: "/(dashboard)/inventory/production", icon: Package },
    ],
  },
  {
    title: "Taxes",
    titleNe: "करहरू",
    href: "/(dashboard)/taxes",
    icon: Percent,
    children: [
      { title: "VAT Returns", titleNe: "भ्याट रिटर्न", href: "/(dashboard)/taxes/vat", icon: Percent },
      { title: "TDS Management", titleNe: "टिडिएस व्यवस्थापन", href: "/(dashboard)/taxes/tds", icon: DollarSign },
    ],
  },
  {
    title: "Budget",
    titleNe: "बजेट",
    href: "/(dashboard)/budget",
    icon: Wallet,
  },
  {
    title: "Payroll",
    titleNe: "पेरोल",
    href: "/(dashboard)/payroll",
    icon: Users,
    children: [
      { title: "Employees", titleNe: "कर्मचारीहरू", href: "/(dashboard)/payroll/employees", icon: Users },
      { title: "Salary", titleNe: "तलब", href: "/(dashboard)/payroll/salary", icon: DollarSign },
      { title: "Attendance", titleNe: "उपस्थिति", href: "/(dashboard)/payroll/attendance", icon: Users },
    ],
  },
  {
    title: "Cooperative",
    titleNe: "सहकारी",
    href: "/(dashboard)/cooperative",
    icon: Building2,
    children: [
      { title: "Members", titleNe: "सदस्यहरू", href: "/(dashboard)/cooperative/members", icon: Users },
      { title: "Loans", titleNe: "ऋणहरू", href: "/(dashboard)/cooperative/loans", icon: DollarSign },
      { title: "Savings", titleNe: "बचत", href: "/(dashboard)/cooperative/savings", icon: Wallet },
    ],
  },
  {
    title: "Reports",
    titleNe: "प्रतिवेदनहरू",
    href: "/(dashboard)/reports",
    icon: FileText,
  },
  {
    title: "Assets",
    titleNe: "सम्पत्तिहरू",
    href: "/(dashboard)/assets",
    icon: Building2,
  },
  {
    title: "Settings",
    titleNe: "सेटिङ्गहरू",
    href: "/(dashboard)/settings",
    icon: Settings,
  },
];
