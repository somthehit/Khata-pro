import { z } from "zod";

export const invoiceSchema = z.object({
  customerId: z.string().min(1, "Customer is required"),
  invoiceDate: z.string().min(1, "Date is required"),
  dueDate: z.string().optional(),
  paymentMethod: z.string().optional(),
  notes: z.string().optional(),
  items: z.array(z.object({
    productId: z.string().optional(),
    description: z.string().min(1, "Description is required"),
    quantity: z.string().min(1, "Quantity is required"),
    rate: z.string().min(1, "Rate is required"),
    taxCode: z.string().default("S"),
  })).min(1, "At least one item required"),
});

export type InvoiceInput = z.infer<typeof invoiceSchema>;
