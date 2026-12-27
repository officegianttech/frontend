import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email("Enter a valid email address"),
  password: z.string().min(1, "Enter your password"),
  rememberMe: z.boolean(),
});

export const signupSchema = z.object({
  firstName: z.string().min(1, "Enter your first name"),
  lastName: z.string().min(1, "Enter your last name"),
  email: z.string().email("Enter a valid email address"),
  phoneCountryCode: z
    .string()
    .regex(/^\+\d{1,4}$/, "Enter a valid country code"),
  phone: z.string().refine((value) => {
    const digits = value.replace(/\D/g, "").replace(/^0+/, "");
    return digits.length === 0 || digits.length >= 7;
  }, "Enter a valid phone number"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

export const forgotPasswordEmailSchema = z.object({
  email: z.string().email("Enter a valid email address"),
});

export const forgotPasswordOtpSchema = z.object({
  code: z.string().regex(/^\d{6}$/, "Enter the 6-digit code"),
});

export const forgotPasswordResetSchema = z
  .object({
    password: z.string().min(8, "Password must be at least 8 characters"),
    confirmPassword: z.string().min(1, "Confirm your password"),
  })
  .refine((values) => values.password === values.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export type LoginValues = z.infer<typeof loginSchema>;
export type SignupValues = z.infer<typeof signupSchema>;
export type ForgotPasswordEmailValues = z.infer<typeof forgotPasswordEmailSchema>;
export type ForgotPasswordOtpValues = z.infer<typeof forgotPasswordOtpSchema>;
export type ForgotPasswordResetValues = z.infer<typeof forgotPasswordResetSchema>;
