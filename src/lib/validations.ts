import { z } from "zod";

export const createTransactionSchema = z.object({
  amount: z
    .number({ error: "Enter a valid amount" })
    .positive("Amount must be greater than ₹0")
    .max(10000000, "Amount seems too large"),
  category_id: z.string().uuid("Pick a valid category").nullable().optional(),
  merchant: z
    .string()
    .trim()
    .max(80, "Merchant name must be under 80 characters")
    .optional()
    .nullable(),
  note: z
    .string()
    .trim()
    .max(160, "Note must be under 160 characters")
    .optional()
    .nullable(),
  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be YYYY-MM-DD"),
  source: z.enum(["manual", "screenshot", "share"]).default("manual"),
  upi_ref: z.string().trim().max(64).optional().nullable(),
});

export const createCategorySchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Category name is required")
    .max(32, "Category name must be 32 characters or less"),
  icon: z.string().trim().min(1).max(32).default("tag"),
  color: z
    .string()
    .regex(/^#[0-9A-Fa-f]{6}$/, "Pick a valid hex color")
    .default("#8B5CF6"),
  monthly_limit: z
    .number()
    .positive("Limit must be greater than ₹0")
    .max(10000000)
    .nullable()
    .optional(),
});

export const updateCategorySchema = createCategorySchema.partial();

export type CreateTransactionInput = z.infer<typeof createTransactionSchema>;
export type CreateCategoryInput = z.infer<typeof createCategorySchema>;
export type UpdateCategoryInput = z.infer<typeof updateCategorySchema>;
