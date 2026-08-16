import { z } from "zod";

const strongPassword = z
  .string()
  .min(1, "Password is required")
  .min(8, "Password must be at least 8 characters")
  .regex(/[a-z]/, "Include at least one lowercase letter")
  .regex(/[A-Z]/, "Include at least one uppercase letter")
  .regex(/\d/, "Include at least one number")
  .regex(
    /[^A-Za-z0-9]/,
    "Include at least one special character (!@#$%...)"
  );

export const updatePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Current password is required"),
    password: strongPassword,
    rePassword: z.string().min(1, "Please confirm your new password"),
  })
  .refine((data) => data.password === data.rePassword, {
    message: "Passwords do not match",
    path: ["rePassword"],
  })
  .refine((data) => data.password !== data.currentPassword, {
    message: "New password must be different from current password",
    path: ["password"],
  });

export type UpdatePasswordFormData = z.infer<typeof updatePasswordSchema>;
