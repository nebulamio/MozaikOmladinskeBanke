import { z } from "zod";

/** Jedna definicija za server i drizzle-kit (koji ne smije tražiti varijable servera). */
export const databaseEnvSchema = z.object({
  DATABASE_URL: z.url({ protocol: /^postgres(ql)?$/ }),
});
