import { ALWAYS_ALLOWED_COUNTRY, INITIAL_ALLOWED_COUNTRIES } from "@shared/constants/country.const";
import { MS_PER_MINUTE } from "@shared/constants/time.const";
import { createIpMatcher, parseIpRange, type IpRange } from "@shared/security/ipRange";
import { db, type DbExecutor, type Transaction } from "../../db/client";
import { createCachedValue } from "../../lib/cachedValue";
import { findActiveBlockRanges, findAllowedCountryCodes, findExceptionRanges } from "./accessRules.repository";
import { countryOfIp } from "./ipCountry";

type IpMatcher = ReturnType<typeof createIpMatcher>;

interface AccessRules {
  blocks: readonly { id: number; range: IpRange; expiresAt: Date | null }[];
  exceptions: readonly IpRange[];
  countries: ReadonlySet<string>;
}

export const REJECTION = { ADDRESS: "address", COUNTRY: "country" } as const;
export type Rejection =
  | { kind: typeof REJECTION.ADDRESS; blockId: number; range: string }
  | { kind: typeof REJECTION.COUNTRY; countryCode: string };

function toRange(cidr: string): IpRange {
  const range = parseIpRange(cidr);
  if (!range) throw new Error(`Stored IP range cannot be read: ${cidr}`);
  return range;
}

async function loadRules(executor: DbExecutor): Promise<AccessRules> {
  // Jedan po jedan, jer transakcija ima samo jednu vezu.
  const blocks = await findActiveBlockRanges(executor);
  const exceptions = await findExceptionRanges(executor);
  const countries = await findAllowedCountryCodes(executor);
  return {
    blocks: blocks.map((block) => ({ ...block, range: toRange(block.range) })),
    exceptions: exceptions.map(({ range }) => toRange(range)),
    // Prazna tabela znači da početna lista još nije upisana; tada bi inače svi bili odbijeni.
    countries: new Set(countries.length > 0 ? [...countries, ALWAYS_ALLOWED_COUNTRY] : INITIAL_ALLOWED_COUNTRIES),
  };
}

const accessRules = createCachedValue<AccessRules>({
  label: "access rules",
  maxAgeMs: MS_PER_MINUTE,
  load: () => loadRules(db),
  // Kvar baze ne smije zaključati sve posjetioce.
  fallback: { blocks: [], exceptions: [], countries: new Set(INITIAL_ALLOWED_COUNTRIES) },
});

/** Izmjena na ovoj instanci važi odmah, a na ostalim najkasnije za minut. */
export const refreshAccessRules = accessRules.invalidate;

const isExcepted = ({ exceptions }: AccessRules, matches: IpMatcher) => exceptions.some(matches);

export async function isExceptedAddress(ip: string): Promise<boolean> {
  return isExcepted(await accessRules.get(), createIpMatcher(ip));
}

/** `null`: zahtjev prolazi. Izuzetak ima prednost nad svim, a nepoznata zemlja se ne odbija. */
function evaluate(rules: AccessRules, ip: string): Rejection | null {
  const matches = createIpMatcher(ip);
  if (isExcepted(rules, matches)) return null;
  const now = new Date();
  const block = rules.blocks.find(({ range, expiresAt }) => (expiresAt === null || expiresAt > now) && matches(range));
  if (block) return { kind: REJECTION.ADDRESS, blockId: block.id, range: block.range.cidr };
  const countryCode = countryOfIp(ip);
  const isAllowed = countryCode === null || rules.countries.has(countryCode);
  return isAllowed ? null : { kind: REJECTION.COUNTRY, countryCode };
}

export async function findRejection(ip: string | null): Promise<Rejection | null> {
  return ip === null ? null : evaluate(await accessRules.get(), ip);
}

/** Da li bi adresa bila odbijena s pravilima kakva su u još nezavršenoj transakciji. */
export async function wouldBeRejected(tx: Transaction, ip: string | null): Promise<boolean> {
  return ip !== null && evaluate(await loadRules(tx), ip) !== null;
}
