import { z } from "zod";
import { NODE_ENVS } from "@shared/constants/environment.const";
import { databaseEnvSchema } from "./database-env";
import { loadEnvFile } from "./load-env-file";
import { parseEnv } from "./parse-env";

const envSchema = databaseEnvSchema.extend({
  NODE_ENV: z.enum([NODE_ENVS.DEVELOPMENT, NODE_ENVS.PRODUCTION]),
  HOST: z.string().min(1),
  PORT: z.coerce.number().int().positive(),
});

loadEnvFile();

export const env = parseEnv(envSchema);
export const isProduction = env.NODE_ENV === NODE_ENVS.PRODUCTION;
