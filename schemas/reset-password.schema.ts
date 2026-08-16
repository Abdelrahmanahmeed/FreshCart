import { z } from "zod";

export const resetPasswordSchema = z
  .object({
    newPassword: z
      .string()
      .min(1, "Password is required")
      .min(8, "Password must be at least 8 characters")
      .regex(/[a-z]/, "Include at least one lowercase letter")
      .regex(/[A-Z]/, "Include at least one uppercase letter")
      .regex(/\d/, "Include at least one number")
      .regex(
        /[^A-Za-z0-9]/,
        "Include at least one special character (!@#$%...)"
      ),
    confirmPassword: z.string().min(1, "Please confirm your password"),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export type ResetPasswordFormData = z.infer<typeof resetPasswordSchema>;

export function getPasswordStrength(password: string) {
  if (!password) {
    return { label: "Empty", score: 0, width: "0%", color: "bg-gray-200" };
  }

  let score = 0;
  if (password.length >= 8) score += 1;
  if (password.length >= 12) score += 1;
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score += 1;
  if (/\d/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password)) score += 1;

  if (score <= 2) {
    return { label: "Weak", score, width: "33%", color: "bg-red-500" };
  }
  if (score <= 3) {
    return { label: "Medium", score, width: "66%", color: "bg-amber-400" };
  }
  return { label: "Strong", score, width: "100%", color: "bg-green-500" };
}
