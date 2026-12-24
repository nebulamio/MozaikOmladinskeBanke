/**
 * IP adrese i opsezi (CIDR), isto na serveru i na klijentu.
 * - IPv4 bez prefiksa je jedna adresa (/32).
 * - IPv6 bez prefiksa je cijeli /64: toliko obično dobije jedan korisnik i unutra slobodno mijenja adresu.
 * - `::ffff:1.2.3.4` (IPv4 kroz IPv6 vezu) je isto što i `1.2.3.4`.
 */
type IpVersion = 4 | 6;

interface IpAddress {
  version: IpVersion;
  value: bigint;
}

export interface IpRange {
  version: IpVersion;
  /** Bitovi iza prefiksa su nule. */
  network: bigint;
  prefix: number;
  /** Npr. `1.2.3.0/24` ili `2001:db8::/64`. */
  cidr: string;
}

const BITS: Record<IpVersion, number> = { 4: 32, 6: 128 };
/** Mreža koju obično dobije jedan IPv6 korisnik; pokušaji se po njoj i broje i blokiraju. */
export const IPV6_CLIENT_PREFIX = 64;
const SINGLE_ADDRESS_PREFIX: Record<IpVersion, number> = { 4: 32, 6: IPV6_CLIENT_PREFIX };
/** Opseg s kraćim prefiksom sigurno obuhvata i osobe koje ne treba blokirati. */
const WIDE_RANGE_PREFIX: Record<IpVersion, number> = { 4: 16, 6: 48 };
/** Kraći prefiks bi jednim pravilom obuhvatio velik dio interneta. */
const MIN_PREFIX: Record<IpVersion, number> = { 4: 8, 6: 16 };

const IPV4_PARTS = 4;
const IPV4_PART_MAX = 255;
const IPV6_GROUPS = 8;
/** Prvih 96 bita adrese `::ffff:a.b.c.d`. */
const IPV4_MAPPED_HEAD = 0xffffn;

function parseIpv4(text: string): bigint | null {
  const parts = text.split(".");
  const isValid = parts.length === IPV4_PARTS && parts.every((part) => /^\d{1,3}$/.test(part) && Number(part) <= IPV4_PART_MAX);
  return isValid ? parts.reduce((value, part) => (value << 8n) | BigInt(part), 0n) : null;
}

/** Zadnja 32 bita smiju biti zapisana kao IPv4; pretvara ih u dvije heksadecimalne grupe. */
function withoutIpv4Tail(text: string): string | null {
  const tailStart = text.lastIndexOf(":") + 1;
  const tail = text.slice(tailStart);
  if (!tail.includes(".")) return text;
  const value = parseIpv4(tail);
  if (value === null) return null;
  return `${text.slice(0, tailStart)}${(value >> 16n).toString(16)}:${(value & 0xffffn).toString(16)}`;
}

function parseIpv6(text: string): bigint | null {
  // Zona (`fe80::1%eth0`) nije dio adrese.
  const address = withoutIpv4Tail(text.toLowerCase().replace(/%.*$/, ""));
  if (address === null) return null;
  const [head = "", tail, ...rest] = address.split("::");
  if (rest.length > 0) return null;

  const headGroups = head === "" ? [] : head.split(":");
  const tailGroups = tail === undefined || tail === "" ? [] : tail.split(":");
  const missing = IPV6_GROUPS - headGroups.length - tailGroups.length;
  // `::` zamjenjuje bar jednu grupu; bez njega moraju biti sve.
  if (tail === undefined ? missing !== 0 : missing < 1) return null;
  const groups = [...headGroups, ...Array<string>(missing).fill("0"), ...tailGroups];
  if (!groups.every((group) => /^[0-9a-f]{1,4}$/.test(group))) return null;
  return groups.reduce((value, group) => (value << 16n) | BigInt(`0x${group}`), 0n);
}

function parseIp(text: string): IpAddress | null {
  const isIpv6 = text.includes(":");
  const value = isIpv6 ? parseIpv6(text) : parseIpv4(text);
  if (value === null) return null;
  if (isIpv6 && value >> 32n === IPV4_MAPPED_HEAD) return { version: 4, value: value & 0xffffffffn };
  return { version: isIpv6 ? 6 : 4, value };
}

/** RFC 5952: mala slova, bez vodećih nula, a prvi najduži niz nula je `::`. */
function formatIpv6(value: bigint): string {
  const groups = Array.from({ length: IPV6_GROUPS }, (_, index) =>
    ((value >> BigInt((IPV6_GROUPS - 1 - index) * 16)) & 0xffffn).toString(16),
  );
  const text = groups.join(":");
  const zeroRuns = text.match(/\b0(?::0)+\b/g) ?? [];
  const longest = zeroRuns.reduce((best, run) => (run.length > best.length ? run : best), "");
  if (longest === "") return text;
  const start = text.search(new RegExp(`\\b${longest}\\b`));
  return `${text.slice(0, start).replace(/:$/, "")}::${text.slice(start + longest.length).replace(/^:/, "")}`;
}

function formatIp({ version, value }: IpAddress): string {
  if (version === 6) return formatIpv6(value);
  return [24n, 16n, 8n, 0n].map((shift) => (value >> shift) & 0xffn).join(".");
}

function networkOf({ version, value }: IpAddress, prefix: number): bigint {
  const hostBits = BigInt(BITS[version] - prefix);
  return (value >> hostBits) << hostBits;
}

/** Jedinstven zapis adrese, ili `null` ako tekst nije IP adresa. */
export function normalizeIp(text: string): string | null {
  const address = parseIp(text.trim());
  return address && formatIp(address);
}

/** Adresa ili opseg; `1.2.3.4/24` postaje `1.2.3.0/24`. `null` za neispravan unos. */
export function parseIpRange(text: string): IpRange | null {
  const [addressPart = "", prefixPart, ...rest] = text.trim().split("/");
  const address = parseIp(addressPart);
  if (!address || rest.length > 0) return null;
  const { version } = address;
  // Prefiks uz IPv4 zapisan kao IPv6 broji se od 128, pa bi `/24` značilo nešto drugo.
  if (prefixPart !== undefined && (!/^\d{1,3}$/.test(prefixPart) || (version === 4 && addressPart.includes(":")))) return null;
  const prefix = prefixPart === undefined ? SINGLE_ADDRESS_PREFIX[version] : Number(prefixPart);
  if (prefix > BITS[version]) return null;
  const network = networkOf(address, prefix);
  return { version, network, prefix, cidr: `${formatIp({ version, value: network })}/${prefix}` };
}

/** Provjera jedne adrese prema više opsega; adresa se čita samo jednom. */
export function createIpMatcher(ip: string): (range: IpRange) => boolean {
  const address = parseIp(ip);
  return (range) =>
    address !== null && address.version === range.version && networkOf(address, range.prefix) === range.network;
}

/** Da li opseg zapisan kao tekst obuhvata adresu; nepoznata adresa i neispravan opseg su „ne“. */
export function coversIp(cidr: string, ip: string | null): boolean {
  const range = parseIpRange(cidr);
  return ip !== null && range !== null && createIpMatcher(ip)(range);
}

export const isTooWideRange = ({ version, prefix }: IpRange): boolean => prefix < MIN_PREFIX[version];

export const isWideRange = ({ version, prefix }: IpRange): boolean => prefix < WIDE_RANGE_PREFIX[version];

/** Broj adresa, ili `null` za IPv6 opseg, gdje broj ništa ne govori. */
export function addressCount({ version, prefix }: IpRange): number | null {
  if (prefix === BITS[version]) return 1;
  return version === 4 ? 2 ** (BITS[version] - prefix) : null;
}

/** Jedna IPv4 adresa se prikazuje bez `/32`. */
export const displayRange = (cidr: string): string => cidr.replace(/^([\d.]+)\/32$/, "$1");

function requireRange(cidr: string): IpRange {
  const range = parseIpRange(cidr);
  if (!range) throw new Error(`Invalid IP range: ${cidr}`);
  return range;
}

/** Lokalne i interne mreže. Iza proxyja to može biti adresa samog proxyja, ista za sve posjetioce. */
const INTERNAL_RANGES = [
  "0.0.0.0/8",
  "10.0.0.0/8",
  "100.64.0.0/10",
  "127.0.0.0/8",
  "169.254.0.0/16",
  "172.16.0.0/12",
  "192.168.0.0/16",
  "::/128",
  "::1/128",
  "fc00::/7",
  "fe80::/10",
].map(requireRange);

export const isInternalIp = (ip: string): boolean => INTERNAL_RANGES.some(createIpMatcher(ip));
