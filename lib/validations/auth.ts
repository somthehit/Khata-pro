import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(1, "Password is required"),
});

const passwordSchema = z
  .string()
  .min(12, "Password must be at least 12 characters")
  .regex(/[A-Z]/, "Password must include an uppercase letter")
  .regex(/[a-z]/, "Password must include a lowercase letter")
  .regex(/[0-9]/, "Password must include a number")
  .regex(/[^A-Za-z0-9]/, "Password must include a special character");

export const registerSchema = z
  .object({
    name: z.string().min(1, "Name is required"),
    email: z.string().email("Invalid email address"),
    password: passwordSchema,
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export const organizationSchema = z.object({
  orgName: z.string().min(1, "Organization name is required"),
  pan: z
    .string()
    .regex(/^\d{9}$/, "PAN must be a 9-digit number")
    .or(z.literal(""))
    .optional(),
  registrationNo: z
    .string()
    .regex(/^\d{7,15}$/, "Registration number must be 7-15 digits")
    .or(z.literal(""))
    .optional(),
  orgType: z.string().min(1, "Organization type is required"),
  phone: z
    .string()
    .regex(/^9\d{9}$/, "Phone must be a valid 10-digit Nepali number")
    .or(z.literal(""))
    .optional(),
  address: z.string().optional(),
  province: z.string().optional(),
  district: z.string().optional(),
  municipality: z.string().optional(),
});

export const onboardingPreferencesSchema = z.object({
  fiscalYearFormat: z.enum(["BS", "AD"]),
  defaultCurrency: z.enum(["NPR", "USD", "EUR", "INR"]),
  taxSystem: z.enum(["VAT", "PAN"]),
  invoicePrefix: z.string().min(1, "Prefix is required").max(10),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type OrganizationInput = z.infer<typeof organizationSchema>;
export type OnboardingPreferencesInput = z.infer<typeof onboardingPreferencesSchema>;
