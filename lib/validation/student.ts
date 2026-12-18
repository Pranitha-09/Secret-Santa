import { z } from "zod";

export const studentAccountSchema = z.object({
  rollNumber: z.string().trim().min(1).max(50),
  password: z.string().min(12).max(128),
  confirmPassword: z.string().min(12).max(128),
}).superRefine((value, context) => {
  if (value.password !== value.confirmPassword) {
    context.addIssue({
      code: "custom",
      message: "Passwords do not match.",
      path: ["confirmPassword"],
    });
  }
});

export const studentLoginSchema = z.object({
  rollNumber: z.string().trim().min(1).max(50),
  password: z.string().min(1).max(128),
});
