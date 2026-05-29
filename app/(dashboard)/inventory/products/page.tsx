"use client";

import { useState } from "react";
import { PageHeader } from "@/components/shared";
import { DataTable, type Column } from "@/components/shared";
import { Button, Badge } from "@/components/ui";
import { Plus, FileDown, Package } from "lucide-react";

const products = [
  { id: "1", name: "Office Chair", sku: "FUR-001", category: "Furniture", price: 8500, stock: 45, unit: "pcs", status: "active" },
  { id: "2", name: "Laptop - Dell XPS", sku: "ELC-001", category: "Electronics", price: 185000, stock: 12, unit: "pcs", status: "active" },
  { id: "3", name: "A4 Paper (Box)", sku: "STN-001", category: "Stationery", price: 2500, stock: 200, unit: "box", status: "active" },
  { id: "4", name: "Printer HP LaserJet", sku: "ELC-002", category: "Electronics", price: 45000, stock: 5, unit: "pcs", status: "active" },
  { id: "5", name: "Whiteboard 4x6", sku: "FUR-002", category: "Furniture", price: 3200, stock: 0, unit: "pcs", status: "out_of_stock" },
  { id: "6", name: "Stapler (Heavy Duty)", sku: "STN-002", category: "Stationery", price: 850, stock: 150, unit: "pcs", status: "active" },
];

const columns: Column<(typeof products)[0]>[] = [
  { key: "name", header: "Product Name", headerNe: "उत्पादनको नाम", className: "min-w-[180px]" },
  { key: "sku", header: "SKU", headerNe: "एसकेयू", className: "font-mono text-xs" },
  { key: "category", header: "Category", headerNe: "वर्ग" },
  {
    key: "price",
    header: "Sale Price",
    headerNe: "बिक्री मूल्य",
    render: (item) => `रू ${item.price.toLocaleString()}`,
  },
  {
    key: "stock",
    header: "Stock",
    headerNe: "मौज्दात",
    render: (item) => (
      <span
        className={`font-medium ${
          item.stock === 0
            ? "text-destructive"
            : item.stock < 20
              ? "text-warning"
              : ""
        }`}
      >
        {item.stock} {item.unit}
      </span>
    ),
  },
  {
    key: "status",
    header: "Status",
    headerNe: "स्थिति",
    render: (item) => (
      <Badge
        variant={
          item.status === "active"
            ? "success"
            : item.status === "out_of_stock"
              ? "destructive"
              : "secondary"
        }
      >
        {item.status === "out_of_stock" ? "Out of Stock" : item.status}
      </Badge>
    ),
  },
];

export default function ProductsPage() {
  const [data] = useState(products);
  const [view, setView] = useState<"grid" | "list">("list");

  return (
    <div>
      <PageHeader
        title="Products"
        titleNe="उत्पादनहरू"
        description="Manage your product catalog and inventory"
        actions={
          <>
            <div className="flex rounded-md border">
              <button
                className={`px-3 py-1.5 text-xs font-medium ${view === "list" ? "bg-primary text-primary-foreground" : ""}`}
                onClick={() => setView("list")}
              >
                List
              </button>
              <button
                className={`px-3 py-1.5 text-xs font-medium ${view === "grid" ? "bg-primary text-primary-foreground" : ""}`}
                onClick={() => setView("grid")}
              >
                Grid
              </button>
            </div>
            <Button variant="outline" size="sm">
              <FileDown className="mr-1 h-3.5 w-3.5" />
              Export
            </Button>
            <Button size="sm">
              <Plus className="mr-1 h-3.5 w-3.5" />
              Add Product
            </Button>
          </>
        }
      />

      {view === "list" ? (
        <div className="rounded-lg border bg-card">
          <div className="p-2">
            <DataTable
              columns={columns}
              data={data}
              pageSize={10}
              searchable
              searchKeys={["name", "sku", "category"]}
            />
          </div>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {data.map((product) => (
            <div
              key={product.id}
              className="rounded-lg border bg-card p-4 transition-shadow hover:shadow-md"
            >
              <div className="mb-3 flex h-24 items-center justify-center rounded-md bg-secondary">
                <Package className="h-8 w-8 text-muted-foreground" />
              </div>
              <h3 className="font-medium">{product.name}</h3>
              <p className="text-xs text-muted-foreground">{product.sku}</p>
              <div className="mt-3 flex items-center justify-between">
                <span className="text-sm font-bold">
                  रू {product.price.toLocaleString()}
                </span>
                <span
                  className={`text-xs font-medium ${
                    product.stock === 0
                      ? "text-destructive"
                      : product.stock < 20
                        ? "text-warning"
                        : "text-success"
                  }`}
                >
                  {product.stock} {product.unit}
                </span>
              </div>
              <p className="mt-1 text-xs text-muted-foreground">
                {product.category}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
