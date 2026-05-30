"use client";

import { useEffect, useState, useCallback } from "react";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { useLanguage } from "@/lib/utils/language";
import Link from "next/link";
import {
  Plus, Pencil, Trash2, X, Loader2, Search, Phone, Mail, MapPin, FileText,
} from "lucide-react";

interface Customer {
  id: string;
  name: string;
  nameNe: string | null;
  email: string | null;
  phone: string | null;
  pan: string | null;
  vatNumber: string | null;
  address: string | null;
  creditLimit: string;
  paymentTerms: number | null;
  isActive: boolean;
  createdAt: string;
}

interface FormData {
  name: string;
  nameNe: string;
  email: string;
  phone: string;
  pan: string;
  vatNumber: string;
  address: string;
  creditLimit: string;
  paymentTerms: number;
  isActive: boolean;
}

const emptyForm: FormData = {
  name: "",
  nameNe: "",
  email: "",
  phone: "",
  pan: "",
  vatNumber: "",
  address: "",
  creditLimit: "0",
  paymentTerms: 30,
  isActive: true,
};

export default function CustomersPage() {
  const { t } = useLanguage();
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);
  const [form, setForm] = useState<FormData>(emptyForm);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchCustomers = useCallback(() => {
    const params = search ? `?search=${encodeURIComponent(search)}` : "";
    fetch(`/api/customers${params}`)
      .then((res) => res.json())
      .then((data) => {
        if (data.customers) setCustomers(data.customers);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [search]);

  useEffect(() => { fetchCustomers(); }, [fetchCustomers]);

  function handleOpenAdd() {
    setEditingCustomer(null);
    setError("");
    setForm(emptyForm);
    setModalOpen(true);
  }

  function handleOpenEdit(customer: Customer) {
    setEditingCustomer(customer);
    setError("");
    setForm({
      name: customer.name,
      nameNe: customer.nameNe ?? "",
      email: customer.email ?? "",
      phone: customer.phone ?? "",
      pan: customer.pan ?? "",
      vatNumber: customer.vatNumber ?? "",
      address: customer.address ?? "",
      creditLimit: customer.creditLimit,
      paymentTerms: customer.paymentTerms ?? 30,
      isActive: customer.isActive,
    });
    setModalOpen(true);
  }

  async function handleSave() {
    setError("");
    if (!form.name) {
      setError(t("Customer name is required", "ग्राहकको नाम आवश्यक छ"));
      return;
    }

    setSaving(true);
    try {
      const url = editingCustomer ? `/api/customers/${editingCustomer.id}` : "/api/customers";
      const method = editingCustomer ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || t("Failed to save", "बचत गर्न असफल"));
        return;
      }

      setModalOpen(false);
      fetchCustomers();
    } catch {
      setError(t("Failed to save", "बचत गर्न असफल"));
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    setDeleting(true);
    try {
      const res = await fetch(`/api/customers/${id}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) {
        alert(data.error || t("Failed to delete", "मेट्न असफल"));
        return;
      }
      setDeleteConfirm(null);
      fetchCustomers();
    } catch {
      alert(t("Failed to delete", "मेट्न असफल"));
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div>
      <PageHeader
        title="Customers"
        titleNe="ग्राहकहरू"
        description="Manage your customer database with PAN tracking"
        breadcrumbs={[
          { label: "Dashboard", href: "/" },
          { label: "Customers" },
        ]}
        actions={
          <Button size="sm" onClick={handleOpenAdd}>
            <Plus className="mr-1 h-4 w-4" /> {t("Add Customer", "ग्राहक थप्नुहोस्")}
          </Button>
        }
      />

      <div className="mb-4">
        <div className="relative max-w-sm">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder={t("Search customers...", "ग्राहक खोज्नुहोस्...")}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </div>
      ) : customers.length === 0 ? (
        <div className="rounded-lg border p-12 text-center">
          <UsersIcon className="mx-auto mb-3 h-10 w-10 text-muted-foreground/40" />
          <p className="text-sm font-medium text-muted-foreground">
            {search
              ? t("No customers match your search", "तपाईंको खोजीसँग मेल खाने ग्राहक छैनन्")
              : t("No customers yet", "अहिलेसम्म कुनै ग्राहक छैनन्")}
          </p>
          {!search && (
            <Button variant="outline" size="sm" className="mt-3" onClick={handleOpenAdd}>
              <Plus className="mr-1 h-4 w-4" /> {t("Add your first customer", "पहिलो ग्राहक थप्नुहोस्")}
            </Button>
          )}
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {customers.map((customer) => (
            <Link
              key={customer.id}
              href={`/sales/customers/${customer.id}`}
              className="group rounded-lg border bg-card p-4 transition-colors hover:border-accent/30 hover:shadow-sm block"
            >
              <div className="flex items-start justify-between mb-2">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="font-medium truncate">{customer.name}</h3>
                    {customer.nameNe && (
                      <span className="text-xs text-muted-foreground truncate">
                        ({customer.nameNe})
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2 mt-0.5">
                    {customer.isActive ? (
                      <Badge variant="success" className="text-[10px]">
                        {t("Active", "सक्रिय")}
                      </Badge>
                    ) : (
                      <Badge variant="destructive" className="text-[10px]">
                        {t("Inactive", "निष्क्रिय")}
                      </Badge>
                    )}
                    {customer.pan && (
                      <span className="text-[10px] text-muted-foreground">
                        PAN: {customer.pan}
                      </span>
                    )}
                  </div>
                </div>
                <div className="flex gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                  <button
                    onClick={(e) => { e.preventDefault(); e.stopPropagation(); handleOpenEdit(customer); }}
                    className="p-1.5 rounded hover:bg-secondary text-muted-foreground hover:text-foreground"
                    title={t("Edit", "सम्पादन")}
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  <button
                    onClick={(e) => { e.preventDefault(); e.stopPropagation(); setDeleteConfirm(customer.id); }}
                    className="p-1.5 rounded hover:bg-destructive/10 text-muted-foreground hover:text-destructive"
                    title={t("Delete", "मेट्नुहोस्")}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <div className="space-y-1 text-xs text-muted-foreground">
                {customer.phone && (
                  <div className="flex items-center gap-1.5">
                    <Phone className="h-3 w-3" /> {customer.phone}
                  </div>
                )}
                {customer.email && (
                  <div className="flex items-center gap-1.5 truncate">
                    <Mail className="h-3 w-3 shrink-0" /> {customer.email}
                  </div>
                )}
                {customer.address && (
                  <div className="flex items-center gap-1.5 truncate">
                    <MapPin className="h-3 w-3 shrink-0" /> {customer.address}
                  </div>
                )}
                {customer.vatNumber && (
                  <div className="flex items-center gap-1.5">
                    <FileText className="h-3 w-3" /> VAT: {customer.vatNumber}
                  </div>
                )}
              </div>

              <div className="mt-2 flex items-center gap-3 text-[11px] text-muted-foreground border-t pt-2">
                {Number(customer.creditLimit) > 0 && (
                  <span>{t("Credit", "क्रेडिट")}: रू {Number(customer.creditLimit).toLocaleString()}</span>
                )}
                {customer.paymentTerms && (
                  <span>{t("Terms", "सर्त")}: {customer.paymentTerms}d</span>
                )}
              </div>
            </Link>
          ))}
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="w-full max-w-lg rounded-lg border bg-card p-6 shadow-lg max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold">
                {editingCustomer
                  ? t("Edit Customer", "ग्राहक सम्पादन")
                  : t("Add Customer", "ग्राहक थप्नुहोस्")}
              </h2>
              <button onClick={() => setModalOpen(false)} className="p-1 rounded hover:bg-secondary">
                <X className="h-4 w-4" />
              </button>
            </div>

            {error && (
              <div className="mb-4 rounded-md bg-destructive/10 p-3 text-sm text-destructive">{error}</div>
            )}

            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>{t("Name (English)", "नाम (अंग्रेजी)")} *</Label>
                  <Input value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} placeholder="e.g. ABC Corp" />
                </div>
                <div className="space-y-2">
                  <Label>{t("Name (Nepali)", "नाम (नेपाली)")}</Label>
                  <Input value={form.nameNe} onChange={(e) => setForm((f) => ({ ...f, nameNe: e.target.value }))} placeholder="e.g. एबीसी कर्प" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>{t("Email", "इमेल")}</Label>
                  <Input type="email" value={form.email} onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))} placeholder="info@abccorp.com" />
                </div>
                <div className="space-y-2">
                  <Label>{t("Phone", "फोन")}</Label>
                  <Input value={form.phone} onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))} placeholder="98XXXXXXXX" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>{t("PAN / VAT", "पान / भ्याट")}</Label>
                  <Input value={form.pan} onChange={(e) => setForm((f) => ({ ...f, pan: e.target.value }))} placeholder="PAN number" />
                </div>
                <div className="space-y-2">
                  <Label>{t("VAT Reg. No.", "भ्याट दर्ता नं.")}</Label>
                  <Input value={form.vatNumber} onChange={(e) => setForm((f) => ({ ...f, vatNumber: e.target.value }))} placeholder="VAT number" />
                </div>
              </div>

              <div className="space-y-2">
                <Label>{t("Address", "ठेगाना")}</Label>
                <Input value={form.address} onChange={(e) => setForm((f) => ({ ...f, address: e.target.value }))} placeholder="e.g. Kathmandu, Nepal" />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>{t("Credit Limit (रू)", "क्रेडिट सीमा (रू)")}</Label>
                  <Input type="number" value={form.creditLimit} onChange={(e) => setForm((f) => ({ ...f, creditLimit: e.target.value }))} />
                </div>
                <div className="space-y-2">
                  <Label>{t("Payment Terms (days)", "भुक्तानी सर्त (दिन)")}</Label>
                  <Input type="number" value={form.paymentTerms} onChange={(e) => setForm((f) => ({ ...f, paymentTerms: Number(e.target.value) }))} />
                </div>
              </div>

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
                {saving ? <Loader2 className="mr-1 h-4 w-4 animate-spin" /> : null}
                {editingCustomer ? t("Update", "अपडेट") : t("Create", "सिर्जना गर्नुहोस्")}
              </Button>
            </div>
          </div>
        </div>
      )}

      {deleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="w-full max-w-sm rounded-lg border bg-card p-6 shadow-lg">
            <h2 className="text-lg font-semibold mb-2">
              {t("Delete Customer", "ग्राहक मेट्नुहोस्")}
            </h2>
            <p className="text-sm text-muted-foreground mb-4">
              {t("Are you sure you want to delete this customer?", "के तपाईं यो ग्राहक मेट्न निश्चित हुनुहुन्छ?")}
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

function UsersIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg {...props} fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z" />
    </svg>
  );
}
