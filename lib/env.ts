import { z } from "zod";

const serverEnvironmentSchema = z.object({
  DATABASE_URL: z.url(),
  AUTH_SECRET: z.string().min(32).optional(),
});

export function getServerEnvironment() {
  return serverEnvironmentSchema.parse(process.env);
}
