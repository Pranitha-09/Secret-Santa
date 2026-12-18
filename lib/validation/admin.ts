import { z } from "zod";

export const adminLoginSchema = z.object({
  email: z.string().trim().toLowerCase().email().max(254),
  password: z.string().min(8).max(128),
});

export const addRosterMemberSchema = z.object({
  eventId: z.string().cuid(),
  name: z.string().trim().min(2).max(100),
});

export const updateRosterMemberSchema = z.object({
  name: z.string().trim().min(2).max(100),
});

export const eventSchema = z.object({
  name: z.string().trim().min(2).max(120),
  edition: z.string().trim().max(100).optional(),
  description: z.string().trim().max(2000).optional(),
  budgetType: z.enum(["FLEXIBLE", "FIXED"]).default("FLEXIBLE"),
  minimumBudget: z.coerce.number().nonnegative().max(1000000).optional(),
  maximumBudget: z.coerce.number().nonnegative().max(1000000).optional(),
  eventDate: z.string().datetime({ offset: true }).optional().or(z.literal("")),
  registrationOpenAt: z.string().datetime({ offset: true }).optional().or(z.literal("")),
  registrationCloseAt: z.string().datetime({ offset: true }).optional().or(z.literal("")),
  lifecycleStatus: z.enum(["DRAFT", "ACTIVE", "COMPLETED", "ARCHIVED"]).default("ACTIVE"),
}).superRefine((value, ctx) => {
  if (
    value.minimumBudget !== undefined &&
    value.maximumBudget !== undefined &&
    value.maximumBudget < value.minimumBudget
  ) {
    ctx.addIssue({
      code: "custom",
      message: "Maximum budget must be greater than or equal to minimum budget.",
      path: ["maximumBudget"],
    });
  }
  if (
    value.registrationOpenAt &&
    value.registrationCloseAt &&
    new Date(value.registrationCloseAt) <= new Date(value.registrationOpenAt)
  ) {
    ctx.addIssue({
      code: "custom",
      message: "Registration closing date must be after opening date.",
      path: ["registrationCloseAt"],
    });
  }
});
