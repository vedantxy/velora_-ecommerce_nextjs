import { z } from "zod";

export const productFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(3, "Product name must be at least 3 characters")
    .max(160, "Product name cannot exceed 160 characters"),
  description: z
    .string()
    .trim()
    .min(10, "Description must be at least 10 characters")
    .max(4000, "Description is too long"),
  price: z.coerce
    .number()
    .positive("Price must be greater than 0")
    .max(10000000, "Price is unreasonably high"),
  stock: z.coerce
    .number()
    .int("Stock must be a whole number")
    .min(0, "Stock cannot be negative")
    .max(100000, "Stock exceeds maximum limit"),
  category: z
    .string()
    .trim()
    .min(2, "Category is required")
    .max(60, "Category is too long")
    .transform((v) => v.toLowerCase()),
  subCategory: z
    .string()
    .trim()
    .min(2, "Subcategory is required")
    .max(60, "Subcategory is too long")
    .transform((v) => v.toLowerCase()),
  brand: z
    .string()
    .trim()
    .min(2, "Brand is required")
    .max(80, "Brand is too long"),
  imagesText: z
    .string()
    .trim()
    .min(1, "Provide at least one image URL or path"),
  variantsText: z
    .string()
    .trim()
    .min(1, "Provide at least one variant (e.g. Standard)"),
  isActive: z.boolean().default(true),
});

export type ProductFormValues = z.input<typeof productFormSchema>;
export type ProductParsedValues = z.output<typeof productFormSchema>;

export const productApiSchema = z.object({
  name: z.string().trim().min(3).max(160),
  description: z.string().trim().min(10).max(4000),
  price: z.coerce.number().positive(),
  stock: z.coerce.number().int().min(0),
  category: z.string().trim().min(2).max(60).transform((v) => v.toLowerCase()),
  subCategory: z.string().trim().min(2).max(60).transform((v) => v.toLowerCase()),
  brand: z.string().trim().min(2).max(80),
  images: z.array(z.string().trim().min(1)).min(1, "At least one image is required"),
  variants: z.array(z.string().trim().min(1)).min(1, "At least one variant is required"),
  isActive: z.boolean().optional().default(true),
});

export function parseCsvOrLines(text: string): string[] {
  return text
    .split(/[\n,]+/)
    .map((s) => s.trim())
    .filter(Boolean);
}
