"use client";

import { useState } from "react";
import { PageHeader } from "@/components/shared";
import { Button } from "@/components/ui";
import { Plus, Trash2, ArrowLeft, Eye } from "lucide-react";
import Link from "next/link";

const VAT_RATE = 0.13;

interface InvoiceLine {
  id: string;
  description: string;
  quantity: string;
  rate: string;
  discount: string;
  taxCode: "S" | "Z" | "E";
  amount: number;
}

const defaultLine: InvoiceLine = {
  id: "",
  description: "",
  quantity: "1",
  rate: "0",
  discount: "0",
  taxCode: "S",
  amount: 0,
};

export default function NewInvoicePage() {
  const [lines, setLines] = useState<InvoiceLine[]>([
    { ...defaultLine, id: crypto.randomUUID() },
  ]);

  const addLine = () => {
    setLines([...lines, { ...defaultLine, id: crypto.randomUUID() }]);
  };

  const removeLine = (id: string) => {
    if (lines.length <= 1) return;
    setLines(lines.filter((l) => l.id !== id));
  };

  const updateLine = (id: string, field: keyof InvoiceLine, value: string) => {
    setLines(
      lines.map((l) => {
        if (l.id !== id) return l;
        const updated = { ...l, [field]: value };
        if (field === "quantity" || field === "rate" || field === "discount") {
          const qty = Number(updated.quantity) || 0;
          const rate = Number(updated.rate) || 0;
          const disc = Number(updated.discount) || 0;
          updated.amount = Math.round((qty * rate - disc) * 100) / 100;
        }
        return updated;
      }),
    );
  };

  const subtotal = lines.reduce((s, l) => s + l.amount, 0);
  const taxableAmount = lines
    .filter((l) => l.taxCode === "S")
    .reduce((s, l) => s + l.amount, 0);
  const vatAmount = Math.round(taxableAmount * VAT_RATE * 100) / 100;
  const total = Math.round((subtotal + vatAmount) * 100) / 100;

  return (
    <div>
      <PageHeader
        title="New Invoice"
        titleNe="नयाँ बीजक"
        actions={
          <Link href="/(dashboard)/sales/invoices">
            <Button variant="outline" size="sm">
              <ArrowLeft className="mr-1 h-3.5 w-3.5" />
              Back
            </Button>
          </Link>
        }
      />

      <div className="space-y-6">
        <div className="rounded-lg border bg-card p-4">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label className="mb-1 block text-xs font-medium text-muted-foreground">
                Customer
              </label>
              <select className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm">
                <option value="">Walk-in Customer (Cash Sale)</option>
                <option value="1">ABC Corp (PAN: 123456789)</option>
                <option value="2">Nepal Traders (PAN: 987654321)</option>
                <option value="3">Himalayan Supplies (PAN: 456789123)</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-muted-foreground">
                Invoice Date (BS)
              </label>
              <input
                type="text"
                defaultValue="2081/08/15"
                className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-muted-foreground">
                Payment Method
              </label>
              <select className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm">
                <option>Cash</option>
                <option>Cheque</option>
                <option>Bank Transfer</option>
                <option>eSewa</option>
                <option>Khalti</option>
                <option>Credit (7 days)</option>
                <option>Credit (15 days)</option>
                <option>Credit (30 days)</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-muted-foreground">
                Due Date
              </label>
              <input
                type="text"
                defaultValue="2081/08/22"
                className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
              />
            </div>
          </div>
        </div>

        <div className="rounded-lg border bg-card">
          <div className="flex items-center justify-between border-b px-4 py-3">
            <h2 className="font-semibold">Invoice Items</h2>
            <Button variant="outline" size="sm" onClick={addLine}>
              <Plus className="mr-1 h-3.5 w-3.5" />
              Add Item
            </Button>
          </div>
          <div className="overflow-x-auto p-2">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-xs text-muted-foreground">
                  <th className="px-3 py-2 text-left font-medium">#</th>
                  <th className="px-3 py-2 text-left font-medium min-w-[200px]">Description</th>
                  <th className="px-3 py-2 text-right font-medium">Qty</th>
                  <th className="px-3 py-2 text-right font-medium">Rate (रू)</th>
                  <th className="px-3 py-2 text-right font-medium">Disc (रू)</th>
                  <th className="px-3 py-2 text-center font-medium">VAT</th>
                  <th className="px-3 py-2 text-right font-medium">Amount (रू)</th>
                  <th className="px-3 py-2" />
                </tr>
              </thead>
              <tbody>
                {lines.map((line, i) => (
                  <tr key={line.id} className="border-b last:border-0">
                    <td className="px-3 py-2 text-xs text-muted-foreground">{i + 1}</td>
                    <td className="px-3 py-2">
                      <input
                        className="h-8 w-full rounded-md border border-input bg-background px-2 text-xs"
                        placeholder="Item description"
                        value={line.description}
                        onChange={(e) => updateLine(line.id, "description", e.target.value)}
                      />
                    </td>
                    <td className="px-3 py-2">
                      <input
                        type="number"
                        className="h-8 w-16 rounded-md border border-input bg-background px-2 text-right text-xs"
                        value={line.quantity}
                        onChange={(e) => updateLine(line.id, "quantity", e.target.value)}
                      />
                    </td>
                    <td className="px-3 py-2">
                      <input
                        type="number"
                        className="h-8 w-24 rounded-md border border-input bg-background px-2 text-right text-xs"
                        value={line.rate}
                        onChange={(e) => updateLine(line.id, "rate", e.target.value)}
                      />
                    </td>
                    <td className="px-3 py-2">
                      <input
                        type="number"
                        className="h-8 w-20 rounded-md border border-input bg-background px-2 text-right text-xs"
                        value={line.discount}
                        onChange={(e) => updateLine(line.id, "discount", e.target.value)}
                      />
                    </td>
                    <td className="px-3 py-2">
                      <select
                        className="h-8 w-16 rounded-md border border-input bg-background px-1 text-xs"
                        value={line.taxCode}
                        onChange={(e) => updateLine(line.id, "taxCode", e.target.value)}
                      >
                        <option value="S">13%</option>
                        <option value="Z">0%</option>
                        <option value="E">Ex</option>
                      </select>
                    </td>
                    <td className="px-3 py-2 text-right font-mono text-xs font-medium">
                      {line.amount.toLocaleString()}
                    </td>
                    <td className="px-3 py-2">
                      <button
                        onClick={() => removeLine(line.id)}
                        className="rounded-md p-1 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="flex justify-end">
          <div className="w-full max-w-xs space-y-2 rounded-lg border bg-card p-4">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Subtotal</span>
              <span>रू {subtotal.toLocaleString()}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">VAT (13%)</span>
              <span>रू {vatAmount.toLocaleString()}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Discount</span>
              <span>रू 0</span>
            </div>
            <div className="flex justify-between border-t pt-2 text-base font-bold">
              <span>Total</span>
              <span>रू {total.toLocaleString()}</span>
            </div>
          </div>
        </div>

        <div className="rounded-lg border bg-card p-4">
          <label className="mb-1 block text-xs font-medium text-muted-foreground">
            Notes / Terms
          </label>
          <textarea
            className="h-16 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
            placeholder="Payment terms, delivery notes..."
          />
        </div>

        <div className="flex items-center justify-end gap-3">
          <Link href="/(dashboard)/sales/invoices">
            <Button variant="outline">Cancel</Button>
          </Link>
          <Button variant="outline">
            <Eye className="mr-1.5 h-4 w-4" />
            Preview
          </Button>
          <Button>
            Save & Print
          </Button>
        </div>
      </div>
    </div>
  );
}
