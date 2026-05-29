"use client";

import { useAuthStore } from "@/lib/stores";
import { APP_NAME_NE } from "@/lib/constants";
import { StatCard } from "@/components/shared";
import { DataTable, type Column } from "@/components/shared";
import {
  DollarSign,
  Receipt,
  Percent,
  Users,
  ArrowUpRight,
  Clock,
  AlertTriangle,
  CheckCircle2,
} from "lucide-react";

const recentTransactions = [
  { id: "1", date: "2081/08/15", description: "Office Supplies", account: "Expenses", debit: 15000, credit: 0, type: "payment" },
  { id: "2", date: "2081/08/15", description: "Sales - ABC Corp", account: "Revenue", debit: 0, credit: 85000, type: "receipt" },
  { id: "3", date: "2081/08/14", description: "Electricity Bill", account: "Utilities", debit: 8500, credit: 0, type: "payment" },
  { id: "4", date: "2081/08/14", description: "Consulting Income", account: "Revenue", debit: 0, credit: 120000, type: "receipt" },
  { id: "5", date: "2081/08/13", description: "Inventory Purchase", account: "Inventory", debit: 45000, credit: 0, type: "payment" },
];

const columns: Column<(typeof recentTransactions)[0]>[] = [
  { key: "date", header: "Date", headerNe: "मिति" },
  { key: "description", header: "Description", headerNe: "विवरण", className: "min-w-[200px]" },
  { key: "account", header: "Account", headerNe: "खाता" },
  {
    key: "debit",
    header: "Debit",
    headerNe: "डेबिट",
    render: (item) =>
      item.debit > 0 ? (
        <span className="font-medium text-destructive">रू {item.debit.toLocaleString()}</span>
      ) : (
        "-"
      ),
  },
  {
    key: "credit",
    header: "Credit",
    headerNe: "क्रेडिट",
    render: (item) =>
      item.credit > 0 ? (
        <span className="font-medium text-success">रू {item.credit.toLocaleString()}</span>
      ) : (
        "-"
      ),
  },
  {
    key: "type",
    header: "Type",
    headerNe: "प्रकार",
    render: (item) => (
      <span
        className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${
          item.type === "receipt"
            ? "bg-success/10 text-success"
            : "bg-destructive/10 text-destructive"
        }`}
      >
        {item.type === "receipt" ? "Receipt" : "Payment"}
      </span>
    ),
  },
];

const alerts = [
  { id: "1", type: "warning", message: "VAT return due in 5 days", icon: AlertTriangle },
  { id: "2", type: "info", message: "3 invoices pending payment", icon: Clock },
  { id: "3", type: "success", message: "TDS filed for last period", icon: CheckCircle2 },
];

export default function DashboardPage() {
  const { user } = useAuthStore();

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-sm text-muted-foreground">
            {APP_NAME_NE} — Welcome, {user?.name}
          </p>
        </div>
        <div className="hidden items-center gap-1 rounded-md border bg-secondary px-3 py-1 text-xs md:flex">
          <span className="text-muted-foreground">Fiscal Year:</span>
          <span className="font-medium">2081/82</span>
          <span className="text-muted-foreground mx-1">|</span>
          <span className="text-muted-foreground">Period:</span>
          <span className="font-medium">Bhadra</span>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {alerts.map((alert) => (
          <div
            key={alert.id}
            className={`inline-flex items-center gap-2 rounded-md px-3 py-1.5 text-xs font-medium ${
              alert.type === "warning"
                ? "bg-warning/10 text-warning"
                : alert.type === "info"
                  ? "bg-accent/10 text-accent"
                  : "bg-success/10 text-success"
            }`}
          >
            <alert.icon className="h-3.5 w-3.5" />
            {alert.message}
          </div>
        ))}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total Revenue"
          value="रू 2,45,000"
          description="This fiscal year"
          icon={DollarSign}
          trend={{ value: 12.5, positive: true }}
          variant="success"
        />
        <StatCard
          title="Pending Invoices"
          value="रू 85,000"
          description="3 invoices awaiting payment"
          icon={Receipt}
          trend={{ value: 8.3, positive: false }}
          variant="warning"
        />
        <StatCard
          title="VAT Payable"
          value="रू 31,850"
          description="Current period (Bhadra)"
          icon={Percent}
          variant="default"
        />
        <StatCard
          title="Active Users"
          value="4"
          description="2 more than last month"
          icon={Users}
          trend={{ value: 50, positive: true }}
          variant="success"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-4">
          <div className="rounded-lg border bg-card">
            <div className="flex items-center justify-between border-b px-4 py-3">
              <h2 className="font-semibold">Recent Transactions</h2>
              <button className="text-xs text-accent hover:underline">
                View All
              </button>
            </div>
            <div className="p-2">
              <DataTable
                columns={columns}
                data={recentTransactions}
                pageSize={5}
              />
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div className="rounded-lg border bg-card p-4">
            <h2 className="mb-3 font-semibold">Quick Actions</h2>
            <div className="space-y-2">
              <button className="flex w-full items-center gap-3 rounded-md border px-3 py-2.5 text-sm transition-colors hover:bg-secondary">
                <div className="rounded-md bg-accent/10 p-1.5">
                  <Receipt className="h-4 w-4 text-accent" />
                </div>
                <span>New Invoice</span>
                <ArrowUpRight className="ml-auto h-3.5 w-3.5 text-muted-foreground" />
              </button>
              <button className="flex w-full items-center gap-3 rounded-md border px-3 py-2.5 text-sm transition-colors hover:bg-secondary">
                <div className="rounded-md bg-success/10 p-1.5">
                  <DollarSign className="h-4 w-4 text-success" />
                </div>
                <span>Record Payment</span>
                <ArrowUpRight className="ml-auto h-3.5 w-3.5 text-muted-foreground" />
              </button>
              <button className="flex w-full items-center gap-3 rounded-md border px-3 py-2.5 text-sm transition-colors hover:bg-secondary">
                <div className="rounded-md bg-warning/10 p-1.5">
                  <Percent className="h-4 w-4 text-warning" />
                </div>
                <span>VAT Return</span>
                <ArrowUpRight className="ml-auto h-3.5 w-3.5 text-muted-foreground" />
              </button>
              <button className="flex w-full items-center gap-3 rounded-md border px-3 py-2.5 text-sm transition-colors hover:bg-secondary">
                <div className="rounded-md bg-primary/10 p-1.5">
                  <Users className="h-4 w-4 text-primary" />
                </div>
                <span>Add Employee</span>
                <ArrowUpRight className="ml-auto h-3.5 w-3.5 text-muted-foreground" />
              </button>
            </div>
          </div>

          <div className="rounded-lg border bg-card p-4">
            <h2 className="mb-3 font-semibold">Budget Overview</h2>
            <div className="space-y-3">
              <BudgetBar label="Revenue" current={78} total={100} color="bg-success" />
              <BudgetBar label="Expenses" current={62} total={100} color="bg-accent" />
              <BudgetBar label="Capex" current={35} total={100} color="bg-warning" />
            </div>
          </div>

          <div className="rounded-lg border bg-card p-4">
            <h2 className="mb-3 font-semibold">Tax Calendar</h2>
            <div className="space-y-2">
              <CalendarItem date="2081/09/07" label="VAT Return Due" status="upcoming" />
              <CalendarItem date="2081/09/25" label="TDS Payment Due" status="upcoming" />
              <CalendarItem date="2081/10/15" label="Advance Tax Q2" status="future" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function BudgetBar({
  label,
  current,
  total,
  color,
}: {
  label: string;
  current: number;
  total: number;
  color: string;
}) {
  const pct = Math.round((current / total) * 100);
  return (
    <div>
      <div className="mb-1 flex justify-between text-xs">
        <span>{label}</span>
        <span className="text-muted-foreground">
          {current}% / {total}%
        </span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-secondary">
        <div
          className={`h-full rounded-full transition-all ${color}`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

function CalendarItem({
  date,
  label,
  status,
}: {
  date: string;
  label: string;
  status: "upcoming" | "future" | "overdue";
}) {
  return (
    <div className="flex items-center gap-3 rounded-md border-l-2 border-l-accent px-3 py-2">
      <div className="text-xs text-muted-foreground">{date}</div>
      <div className="flex-1 text-xs font-medium">{label}</div>
      <span
        className={`rounded px-1.5 py-0.5 text-[10px] font-medium ${
          status === "overdue"
            ? "bg-destructive/10 text-destructive"
            : status === "upcoming"
              ? "bg-warning/10 text-warning"
              : "bg-secondary text-muted-foreground"
        }`}
      >
        {status}
      </span>
    </div>
  );
}
