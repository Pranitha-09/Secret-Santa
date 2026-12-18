import { z } from "zod";

export const registrationStatusSchema = z.enum([
  "PENDING",
  "APPROVED",
  "REJECTED",
]);

export const createRegistrationSchema = z.object({
  eventId: z.string().cuid(),
  rosterMemberId: z.string().cuid(),
});
