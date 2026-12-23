import { isIPv6 } from "node:net";

const IPV4_MAPPED_PREFIX = "::ffff:";
const IPV6_GROUPS = 8;
/** Korisnik dobija najmanje /64, pa bi po punoj adresi mogao mijenjati IP za svaki pokušaj. */
const IPV6_NETWORK_GROUPS = 4;
const UNKNOWN_IP = "unknown";

export function ipEmailSubject(ip: string | null, email: string): string {
  return `${ipSubject(ip)}|${email}`;
}

/** IPv4 cijela adresa; IPv6 mreža /64. */
export function ipSubject(ip: string | null): string {
  if (ip === null) return UNKNOWN_IP;
  if (ip.toLowerCase().startsWith(IPV4_MAPPED_PREFIX)) return ip.slice(IPV4_MAPPED_PREFIX.length);
  if (!isIPv6(ip)) return ip;

  const [head = "", tail = ""] = ip.split("::");
  const headGroups = head === "" ? [] : head.split(":");
  const tailGroups = tail === "" ? [] : tail.split(":");
  const missing = Math.max(0, IPV6_GROUPS - headGroups.length - tailGroups.length);
  const groups = [...headGroups, ...Array<string>(missing).fill("0"), ...tailGroups];
  return groups
    .slice(0, IPV6_NETWORK_GROUPS)
    .map((group) => Number.parseInt(group, 16).toString(16))
    .join(":");
}
