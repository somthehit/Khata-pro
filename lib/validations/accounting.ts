import { z } from "zod";

export const journalEntrySchema = z.object({
  entryDate: z.string().min(1, "Date is required"),
  transactionType: z.string().min(1, "Transaction type is required"),
  narration: z.string().optional(),
  reference: z.string().optional(),
  items: z.array(z.object({
    accountId: z.string().min(1, "Account is required"),
    debit: z.string().optional(),
    credit: z.string().optional(),
    narration: z.string().optional(),
  })).min(2, "At least two lines required"),
});

export type JournalEntryInput = z.infer<typeof journalEntrySchema>;
