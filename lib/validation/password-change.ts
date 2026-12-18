import { z } from "zod";

export const passwordChangeSchema = z
  .object({
    currentPassword: z
      .string()
      .min(1, "Enter your current password.")
      .max(128, "Password must be 128 characters or fewer."),
    newPassword: z
      .string()
      .min(12, "Use at least 12 characters.")
      .max(128, "Password must be 128 characters or fewer."),
    confirmNewPassword: z
      .string()
      .min(1, "Confirm your new password.")
      .max(128, "Password must be 128 characters or fewer."),
  })
  .strict()
  .superRefine((value, context) => {
    if (value.newPassword !== value.confirmNewPassword) {
      context.addIssue({
        code: "custom",
        message: "New passwords do not match.",
        path: ["confirmNewPassword"],
      });
    }

    if (value.newPassword && !/\p{L}/u.test(value.newPassword)) {
      context.addIssue({
        code: "custom",
        message: "Include at least one letter.",
        path: ["newPassword"],
      });
    }

    if (value.newPassword && !/\p{N}/u.test(value.newPassword)) {
      context.addIssue({
        code: "custom",
        message: "Include at least one number.",
        path: ["newPassword"],
      });
    }

    if (value.newPassword && value.newPassword === value.currentPassword) {
      context.addIssue({
        code: "custom",
        message: "Choose a password different from your current one.",
        path: ["newPassword"],
      });
    }
  });
