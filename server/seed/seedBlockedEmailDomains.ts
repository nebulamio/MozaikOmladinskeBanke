import { inArray } from "drizzle-orm";
import { blockedEmailDomains } from "@shared/schema/index";
import { db } from "../db/client";
import { INITIAL_BLOCKED_EMAIL_DOMAINS } from "./blockedEmailDomains.const";

/** Dodaje samo domene kojih nikad nije bilo: domen koji je admin uklonio se ne vraća. */
export async function seedBlockedEmailDomains(): Promise<number> {
  return db.transaction(async (tx) => {
    const existing = await tx
      .select({ domain: blockedEmailDomains.domain })
      .from(blockedEmailDomains)
      .where(inArray(blockedEmailDomains.domain, [...INITIAL_BLOCKED_EMAIL_DOMAINS]));
    const known = new Set(existing.map(({ domain }) => domain));
    const missing = INITIAL_BLOCKED_EMAIL_DOMAINS.filter((domain) => !known.has(domain));
    if (missing.length > 0) await tx.insert(blockedEmailDomains).values(missing.map((domain) => ({ domain })));
    return missing.length;
  });
}
