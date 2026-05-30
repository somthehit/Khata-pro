"use client";

import { useEffect, useState, useCallback } from "react";
import { PageHeader } from "@/components/shared/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useLanguage } from "@/lib/utils/language";
import {
  ChevronDown, ChevronRight, Loader2, Plus, Pencil, Trash2, X
} from "lucide-react";

interface Account {
  id: string;
  code: string;
  name: string;
  nameNe: string | null;
  type: string;
  normalBalance: string;
  level: number;
  isActive: boolean;
  isSystem: boolean;
  parentId: string | null;
}

interface FormData {
  code: string;
  name: string;
  nameNe: string;
  type: string;
  normalBalance: string;
  parentId: string;
  isActive: boolean;
}

const NO_PARENT = "none";

const typeLabels: Record<string, { label: string; labelNe: string }> = {
  assets: { label: "Assets", labelNe: "सम्पत्तिहरू" },
  liabilities: { label: "Liabilities", labelNe: "दायित्वहरू" },
  equity: { label: "Equity", labelNe: "पूँजी" },
  income: { label: "Income", labelNe: "आम्दानी" },
  expenses: { label: "Expenses", labelNe: "खर्चहरू" },
};

const typeOptions = [
  { value: "assets", label: "Assets", labelNe: "सम्पत्तिहरू" },
  { value: "liabilities", label: "Liabilities", labelNe: "दायित्वहरू" },
  { value: "equity", label: "Equity", labelNe: "पूँजी" },
  { value: "income", label: "Income", labelNe: "आम्दानी" },
  { value: "expenses", label: "Expenses", labelNe: "खर्चहरू" },
];

const typeNormalBalance: Record<string, string> = {
  assets: "debit",
  liabilities: "credit",
  equity: "credit",
  income: "credit",
  expenses: "debit",
};

const typeOrder = ["assets", "liabilities", "equity", "income", "expenses"];

const emptyForm: FormData = {
  code: "",
  name: "",
  nameNe: "",
  type: "",
  normalBalance: "debit",
  parentId: NO_PARENT,
  isActive: true,
};

function getNextCode(accounts: Account[], parent: Account | null): string {
  if (!parent) {
    for (let i = 1; i <= 9; i++) {
      const c = String(i);
      if (!accounts.some((a) => a.code === c)) return c;
    }
    return "9";
  }
  const prefix = parent.code;
  const siblings = accounts.filter(
    (a) => a.parentId === parent.id && a.code !== parent.code,
  );
  let maxSuffix = 0;
  for (const s of siblings) {
    const suffix = parseInt(s.code.slice(prefix.length), 10);
    if (!isNaN(suffix) && suffix > maxSuffix) maxSuffix = suffix;
  }
  return prefix + String(maxSuffix + 1).padStart(2, "0");
}

export default function COAPage() {
  const { t } = useLanguage();
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedGroups, setExpandedGroups] = useState<Set<string>>(new Set(["1", "2", "3", "4", "5"]));
  const [modalOpen, setModalOpen] = useState(false);
  const [editingAccount, setEditingAccount] = useState<Account | null>(null);
  const [form, setForm] = useState<FormData>(emptyForm);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [selectedParent, setSelectedParent] = useState<Account | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchAccounts = useCallback(() => {
    fetch("/api/coa")
      .then((res) => res.json())
      .then((data) => {
        if (data.accounts) setAccounts(data.accounts);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => { fetchAccounts(); }, [fetchAccounts]);

  const groupedByType = typeOrder.map((type) => ({
    type,
    ...typeLabels[type],
    groups: accounts
      .filter((a) => a.type === type && a.level === 1)
      .sort((a, b) => a.code.localeCompare(b.code)),
  }));

  function getChildren(parentCode: string, type: string, level: number): Account[] {
    return accounts
      .filter((a) => a.type === type && a.level === level && a.code.startsWith(parentCode) && a.code !== parentCode)
      .sort((a, b) => a.code.localeCompare(b.code));
  }

  function toggleGroup(code: string) {
    setExpandedGroups((prev) => {
      const next = new Set(prev);
      if (next.has(code)) next.delete(code);
      else next.add(code);
      return next;
    });
  }

  function handleOpenAdd(parent?: Account) {
    setEditingAccount(null);
    setError("");
    if (parent) {
      const nextCode = getNextCode(accounts, parent);
      setForm({
        code: nextCode,
        name: "",
        nameNe: "",
        type: parent.type,
        normalBalance: parent.normalBalance,
        parentId: parent.id,
        isActive: true,
      });
      setSelectedParent(parent);
    } else {
      setForm({ ...emptyForm, code: getNextCode(accounts, null), parentId: NO_PARENT });
      setSelectedParent(null);
    }
    setModalOpen(true);
  }

  function handleOpenEdit(account: Account) {
    setEditingAccount(account);
    setError("");
    const parent = account.parentId ? accounts.find((a) => a.id === account.parentId) ?? null : null;
    setSelectedParent(parent);
    setForm({
      code: account.code,
      name: account.name,
      nameNe: account.nameNe ?? "",
      type: account.type,
      normalBalance: account.normalBalance,
      parentId: account.parentId ?? NO_PARENT,
      isActive: account.isActive,
    });
    setModalOpen(true);
  }

  async function handleSave() {
    setError("");
    if (!form.code || !form.name || !form.type) {
      setError(t("Please fill in all required fields", "कृपया सबै आवश्यक फिल्डहरू भर्नुहोस्"));
      return;
    }

    setSaving(true);
    try {
      const level = selectedParent ? selectedParent.level + 1 : 1;
      const url = editingAccount
        ? `/api/coa/${editingAccount.id}`
        : "/api/coa";
      const method = editingAccount ? "PATCH" : "POST";

      const parentId = form.parentId === NO_PARENT ? null : form.parentId;
      const body = editingAccount
        ? { code: form.code, name: form.name, nameNe: form.nameNe, isActive: form.isActive }
        : {
            code: form.code,
            name: form.name,
            nameNe: form.nameNe,
            type: form.type,
            normalBalance: form.normalBalance,
            parentId,
            level,
            isActive: form.isActive,
          };

      const res = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || t("Failed to save", "बचत गर्न असफल"));
        return;
      }

      setModalOpen(false);
      fetchAccounts();
    } catch {
      setError(t("Failed to save", "बचत गर्न असफल"));
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    setDeleting(true);
    try {
      const res = await fetch(`/api/coa/${id}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) {
        alert(data.error || t("Failed to delete", "मेट्न असफल"));
        return;
      }
      setDeleteConfirm(null);
      fetchAccounts();
    } catch {
      alert(t("Failed to delete", "मेट्न असफल"));
    } finally {
      setDeleting(false);
    }
  }

  function handleTypeChange(type: string) {
    setForm((f) => ({ ...f, type, normalBalance: typeNormalBalance[type] ?? "debit" }));
  }

  function handleParentChange(parentId: string) {
    if (parentId === NO_PARENT) {
      setSelectedParent(null);
      setForm((f) => ({ ...f, parentId: NO_PARENT, code: getNextCode(accounts, null) }));
      return;
    }
    const parent = accounts.find((a) => a.id === parentId) ?? null;
    setSelectedParent(parent);
    if (parent) {
      const nextCode = getNextCode(accounts, parent);
      setForm((f) => ({
        ...f,
        parentId,
        type: parent.type,
        normalBalance: parent.normalBalance,
        code: nextCode,
      }));
    }
  }

  function renderAccountRow(account: Account, depth: number) {
    const children = getChildren(account.code, account.type, account.level + 1);
    const hasChildren = children.length > 0;
    const isExpanded = expandedGroups.has(account.code);

    return (
      <div key={account.id}>
        <div
          className="flex items-center gap-2 px-4 py-2 hover:bg-secondary/30 transition-colors group"
          style={{ paddingLeft: `${16 + depth * 24}px` }}
        >
          <span
            className="shrink-0 text-muted-foreground cursor-pointer"
            onClick={() => hasChildren && toggleGroup(account.code)}
          >
            {hasChildren ? (
              isExpanded ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronRight className="h-3.5 w-3.5" />
            ) : (
              <span className="w-3.5 inline-block" />
            )}
          </span>
          <span className="w-16 text-xs font-mono text-muted-foreground">{account.code}</span>
          <span className="flex-1 text-sm font-medium truncate">
            {t(account.name, account.nameNe ?? "")}
          </span>
          <span className="hidden sm:block w-24 text-xs text-muted-foreground">
            {t(account.normalBalance === "debit" ? "Debit" : "Credit", account.normalBalance === "debit" ? "डेबिट" : "क्रेडिट")}
          </span>
          <span className="w-20 text-right">
            {account.isSystem ? (
              <Badge variant="secondary" className="text-[10px]">System</Badge>
            ) : account.isActive ? (
              <Badge variant="success" className="text-[10px]">
                {t("Active", "सक्रिय")}
              </Badge>
            ) : (
              <Badge variant="destructive" className="text-[10px]">
                {t("Inactive", "निष्क्रिय")}
              </Badge>
            )}
          </span>
          <span className="flex items-center gap-0.5">
            <button
              onClick={(e) => { e.stopPropagation(); handleOpenEdit(account); }}
              className="p-1 rounded hover:bg-secondary text-muted-foreground hover:text-foreground"
              title={t("Edit", "सम्पादन")}
            >
              <Pencil className="h-3.5 w-3.5" />
            </button>
            <button
              onClick={(e) => { e.stopPropagation(); handleOpenAdd(account); }}
              className="p-1 rounded hover:bg-secondary text-muted-foreground hover:text-foreground"
              title={t("Add Child", "बाल खाता थप्नुहोस्")}
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
            {!account.isSystem && (
              <button
                onClick={(e) => { e.stopPropagation(); setDeleteConfirm(account.id); }}
                className="p-1 rounded hover:bg-destructive/10 text-muted-foreground hover:text-destructive"
                title={t("Delete", "मेट्नुहोस्")}
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            )}
          </span>
        </div>
        {hasChildren && isExpanded && children.map((child) => renderAccountRow(child, depth + 1))}
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        title="Chart of Accounts"
        titleNe="खाता संरचना"
        description="Manage your chart of accounts with hierarchical account codes"
        breadcrumbs={[
          { label: "Dashboard", href: "/" },
          { label: "Accounting", href: "/accounting" },
          { label: "Chart of Accounts" },
        ]}
        actions={
          <Button size="sm" onClick={() => handleOpenAdd()}>
            <Plus className="mr-1 h-4 w-4" /> {t("Add Account", "खाता थप्नुहोस्")}
          </Button>
        }
      />

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </div>
      ) : (
        <div className="space-y-4">
          {groupedByType.map(({ type, label, labelNe, groups }) => (
            <div key={type} className="rounded-lg border">
              <div className="border-b bg-secondary/30 px-4 py-2">
                <h3 className="text-sm font-semibold">
                  {t(label, labelNe)}
                  <span className="ml-2 text-xs font-normal text-muted-foreground">
                    ({groups.length} {t("groups", "समूह")})
                  </span>
                </h3>
              </div>
              <div className="divide-y">
                {groups.map((group) => renderAccountRow(group, 0))}
                {groups.length === 0 && (
                  <div className="px-4 py-6 text-center text-sm text-muted-foreground">
                    {t("No accounts found", "कुनै खाता फेला परेन")}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="w-full max-w-lg rounded-lg border bg-card p-6 shadow-lg">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold">
                {editingAccount
                  ? t("Edit Account", "खाता सम्पादन")
                  : t("Add Account", "खाता थप्नुहोस्")}
              </h2>
              <button onClick={() => setModalOpen(false)} className="p-1 rounded hover:bg-secondary">
                <X className="h-4 w-4" />
              </button>
            </div>

            {error && (
              <div className="mb-4 rounded-md bg-destructive/10 p-3 text-sm text-destructive">
                {error}
              </div>
            )}

            <div className="space-y-4">
              {!editingAccount && (
                <div className="space-y-2">
                  <Label>{t("Parent Account", "मूल खाता")}</Label>
                  <Select value={form.parentId} onValueChange={handleParentChange}>
                    <SelectTrigger>
                      <SelectValue placeholder={t("None (Level 1)", "कुनै पनि होइन (स्तर १)")} />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">{t("None (Level 1)", "कुनै पनि होइन (स्तर १)")}</SelectItem>
                      {accounts.filter((a) => a.level < 5).map((a) => (
                        <SelectItem key={a.id} value={a.id}>
                          {a.code} - {a.name} ({a.nameNe})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}

              <div className="space-y-2">
                <Label>{t("Account Code", "खाता कोड")} *</Label>
                <Input
                  value={form.code}
                  onChange={(e) => setForm((f) => ({ ...f, code: e.target.value }))}
                  placeholder="e.g. 1101"
                />
              </div>

              <div className="space-y-2">
                <Label>{t("Account Name (English)", "खाता नाम (अंग्रेजी)")} *</Label>
                <Input
                  value={form.name}
                  onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                  placeholder="e.g. Cash in Hand"
                />
              </div>

              <div className="space-y-2">
                <Label>{t("Account Name (Nepali)", "खाता नाम (नेपाली)")}</Label>
                <Input
                  value={form.nameNe}
                  onChange={(e) => setForm((f) => ({ ...f, nameNe: e.target.value }))}
                  placeholder="e.g. हातमा नगद"
                />
              </div>

              {!editingAccount && (
                <>
                  <div className="space-y-2">
                    <Label>{t("Account Type", "खाता प्रकार")} *</Label>
                    <Select value={form.type} onValueChange={handleTypeChange}>
                      <SelectTrigger>
                        <SelectValue placeholder={t("Select type", "प्रकार चयन गर्नुहोस्")} />
                      </SelectTrigger>
                      <SelectContent>
                        {typeOptions.map((opt) => (
                          <SelectItem key={opt.value} value={opt.value}>
                            {t(opt.label, opt.labelNe)}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label>{t("Normal Balance", "सामान्य मौज्दात")}</Label>
                    <Select value={form.normalBalance} onValueChange={(v) => setForm((f) => ({ ...f, normalBalance: v }))}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="debit">{t("Debit", "डेबिट")}</SelectItem>
                        <SelectItem value="credit">{t("Credit", "क्रेडिट")}</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </>
              )}

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="isActive"
                  checked={form.isActive}
                  onChange={(e) => setForm((f) => ({ ...f, isActive: e.target.checked }))}
                  className="h-4 w-4 rounded border-primary"
                />
                <Label htmlFor="isActive" className="cursor-pointer">
                  {t("Active", "सक्रिय")}
                </Label>
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-3">
              <Button variant="outline" size="sm" onClick={() => setModalOpen(false)}>
                {t("Cancel", "रद्द गर्नुहोस्")}
              </Button>
              <Button size="sm" onClick={handleSave} disabled={saving}>
                {saving ? (
                  <Loader2 className="mr-1 h-4 w-4 animate-spin" />
                ) : null}
                {editingAccount ? t("Update", "अपडेट") : t("Create", "सिर्जना गर्नुहोस्")}
              </Button>
            </div>
          </div>
        </div>
      )}

      {deleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="w-full max-w-sm rounded-lg border bg-card p-6 shadow-lg">
            <h2 className="text-lg font-semibold mb-2">
              {t("Delete Account", "खाता मेट्नुहोस्")}
            </h2>
            <p className="text-sm text-muted-foreground mb-4">
              {t("Are you sure you want to delete this account? This action cannot be undone.", "के तपाईं यो खाता मेट्न निश्चित हुनुहुन्छ? यो कार्य पूर्ववत गर्न सकिँदैन।")}
            </p>
            <div className="flex justify-end gap-3">
              <Button variant="outline" size="sm" onClick={() => setDeleteConfirm(null)}>
                {t("Cancel", "रद्द गर्नुहोस्")}
              </Button>
              <Button variant="destructive" size="sm" onClick={() => handleDelete(deleteConfirm)} disabled={deleting}>
                {deleting ? <Loader2 className="mr-1 h-4 w-4 animate-spin" /> : null}
                {t("Delete", "मेट्नुहोस्")}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
