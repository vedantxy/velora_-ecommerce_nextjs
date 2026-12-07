import { z } from "zod";

export const shippingAddressSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "Full name must be at least 2 characters")
    .max(100, "Full name is too long"),
  phone: z
    .string()
    .trim()
    .regex(/^[0-9+\-\s()]{7,15}$/, "Enter a valid phone number (7–15 digits)"),
  addressLine: z
    .string()
    .trim()
    .min(5, "Street address must be at least 5 characters")
    .max(240, "Address line is too long"),
  city: z
    .string()
    .trim()
    .min(2, "City is required")
    .max(80, "City name is too long"),
  state: z
    .string()
    .trim()
    .min(2, "State is required")
    .max(80, "State name is too long"),
  pincode: z
    .string()
    .trim()
    .regex(/^[0-9]{4,10}$/, "Enter a valid numeric pincode / postal code"),
});

export type ShippingAddressInput = z.infer<typeof shippingAddressSchema>;
