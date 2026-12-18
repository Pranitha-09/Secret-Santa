import { z } from "zod";

export const eventStatusSchema = z.enum([
  "DRAFT",
  "OPEN",
  "CLOSED",
  "ASSIGNMENTS_GENERATED",
  "CANCELLED",
]);

export const createEventSchema = z.object({
  title: z.string().trim().min(2).max(120),
  description: z.string().trim().max(2000).optional(),
  registrationOpenAt: z.coerce.date().optional(),
  registrationCloseAt: z.coerce.date(),
}).refine(
  (value) =>
    !value.registrationOpenAt ||
    value.registrationCloseAt > value.registrationOpenAt,
  {
    message: "Registration closing time must be after opening time",
    path: ["registrationCloseAt"],
  },
);
