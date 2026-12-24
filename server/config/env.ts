import { z } from "zod";
import { NODE_ENVS } from "@shared/constants/environment.const";
import { TAG_MANAGER_ID_PATTERN } from "@shared/constants/tagManager.const";
import { databaseEnvSchema } from "./database-env";
import { loadEnvFile } from "./load-env-file";
import { parseEnv } from "./parse-env";

const HMAC_SECRET_MIN_LENGTH = 32;
const DEFAULT_STORAGE_DIR = "uploads";

/** Prazna vrijednost u .env je isto što i izostavljena. */
const optionalText = z
  .string()
  .trim()
  .optional()
  .transform((value) => value || undefined);

const envSchema = databaseEnvSchema
  .extend({
    NODE_ENV: z.enum([NODE_ENVS.DEVELOPMENT, NODE_ENVS.PRODUCTION]),
    HOST: z.string().min(1),
    PORT: z.coerce.number().int().positive(),
    /** Adresa aplikacije u browseru; zahtjev koji mijenja podatke mora doći s nje. */
    APP_ORIGIN: z.url({ protocol: /^https?$/ }).transform((url) => new URL(url).origin),
    /** Broj proxyja ispred servera; pogrešan broj znači pogrešan IP u ograničenju pokušaja. */
    TRUSTED_PROXY_HOPS: z.string().regex(/^\d+$/).transform(Number),
    /** Samo na pravoj adresi: bez ovoga pretraživači ne smiju upisati nijednu stranicu, da test ne završi na Googleu. */
    ALLOW_SEARCH_INDEXING: optionalText.pipe(z.stringbool().optional()),
    /** Google Tag Manager; bez njega se ne učitava nijedan alat za analitiku i marketing. */
    APP_GTM_ID: optionalText.pipe(z.string().regex(TAG_MANAGER_ID_PATTERN).optional()),
    HMAC_SECRET: z.string().min(HMAC_SECRET_MIN_LENGTH),
    BREVO_API_KEY: optionalText,
    BREVO_CONTACT_LIST_ID: optionalText
      .transform((value) => (value === undefined ? undefined : Number(value)))
      .pipe(z.number().int().positive().optional()),
    FILE_STORAGE_DIR: optionalText.transform((directory) => directory ?? DEFAULT_STORAGE_DIR),
    APP_SENDER_EMAIL: optionalText,
    APP_SENDER_NAME: optionalText,
  })
  .superRefine((values, context) => {
    // Bez Brevo ključa email ide u konzolu, što je dozvoljeno samo u razvoju.
    const isEmailRequired = values.NODE_ENV === NODE_ENVS.PRODUCTION || values.BREVO_API_KEY !== undefined;
    if (!isEmailRequired) return;
    for (const name of ["BREVO_API_KEY", "APP_SENDER_EMAIL", "APP_SENDER_NAME"] as const) {
      if (values[name] === undefined) context.addIssue({ code: "custom", path: [name], message: "Required" });
    }
  });

loadEnvFile();

export const env = parseEnv(envSchema);
export const isProduction = env.NODE_ENV === NODE_ENVS.PRODUCTION;
