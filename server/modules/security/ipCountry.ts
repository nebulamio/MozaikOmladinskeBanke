import { lookup } from "geoip-country";
import { isInternalIp } from "@shared/security/ipRange";

/** ISO kod zemlje iz baze GeoLite2 u paketu; `null` za internu adresu i kad zemlja nije poznata. */
export function countryOfIp(ip: string | null): string | null {
  if (ip === null || isInternalIp(ip)) return null;
  return lookup(ip)?.country || null;
}

/** Zemlja prve adrese u opsegu. */
export const countryOfRange = (cidr: string): string | null => countryOfIp(cidr.replace(/\/\d+$/, ""));
