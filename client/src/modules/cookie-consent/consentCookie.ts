import { parseCookie, stringifySetCookie } from "cookie";
import { z } from "zod";
import { SECONDS_PER_DAY } from "@shared/constants/time.const";
import {
  CONSENT_CATEGORIES,
  CONSENT_COOKIE_MAX_AGE_DAYS,
  CONSENT_COOKIE_NAME,
  CONSENT_VERSION,
  TOOL_COOKIE_PREFIXES,
  type ConsentChoice,
} from "./cookieConsent.const";

/** Isti oblik kao u starom sistemu: `v` je verzija, a `ts` vrijeme izbora. */
const storedConsentSchema = z.object({
  analytics: z.boolean(),
  marketing: z.boolean(),
  preferences: z.boolean(),
  v: z.literal(CONSENT_VERSION),
  ts: z.number(),
});

/** `null` dok osoba nije birala, ili kad je izbor istekao ili nije ispravan. */
export function readConsent(): ConsentChoice | null {
  const raw = parseCookie(document.cookie)[CONSENT_COOKIE_NAME];
  if (!raw) return null;
  try {
    const { analytics, marketing, preferences } = storedConsentSchema.parse(JSON.parse(raw));
    return { analytics, marketing, preferences };
  } catch {
    return null;
  }
}

export function storeConsent(choice: ConsentChoice): void {
  const value: z.infer<typeof storedConsentSchema> = { ...choice, v: CONSENT_VERSION, ts: Date.now() };
  document.cookie = stringifySetCookie({
    name: CONSENT_COOKIE_NAME,
    value: JSON.stringify(value),
    maxAge: CONSENT_COOKIE_MAX_AGE_DAYS * SECONDS_PER_DAY,
    path: "/",
    sameSite: "lax",
    secure: window.location.protocol === "https:",
  });
}

/** Briše kolačiće vanjskih alata za svaku vrstu koju osoba nije dozvolila. */
export function deleteDeniedCookies(choice: ConsentChoice): void {
  const prefixes = CONSENT_CATEGORIES.filter((category) => !choice[category]).flatMap(
    (category): readonly string[] => TOOL_COOKIE_PREFIXES[category],
  );
  const names = Object.keys(parseCookie(document.cookie)).filter((name) =>
    prefixes.some((prefix) => name.startsWith(prefix)),
  );
  for (const name of names) {
    for (const domain of getCookieDomains()) {
      document.cookie = stringifySetCookie({ name, value: "", maxAge: 0, path: "/", domain });
    }
  }
}

/** Alati kolačić najčešće vežu za glavni domen, a brisanje radi samo s istim domenom s kojim je postavljen. */
function getCookieDomains(): (string | undefined)[] {
  const parts = window.location.hostname.split(".");
  const parents = parts.slice(0, -1).map((_, index) => parts.slice(index).join("."));
  return [undefined, ...parents];
}
