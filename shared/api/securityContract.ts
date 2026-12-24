import type { ActivityAction } from "../constants/activityLog.const";
import type { IpBlockSource, SuspiciousAddressStatus } from "../constants/ipAccess.const";
import type { SecurityEventMetadata, SecurityEventType } from "../constants/securityEvent.const";
import type { Person } from "./authContract";

type PersonName = Pick<Person, "firstName" | "lastName">;

/** Adresa zahtjeva i zemlja iz koje je, ako se može odrediti. */
export interface ClientLocation {
  ip: string | null;
  countryCode: string | null;
}

/** Kada je i ko dodao red; bez osobe = početna lista ili sistem. */
export interface AddedBy {
  createdAt: string;
  createdBy: PersonName | null;
}

export interface ActivityListItem extends ClientLocation {
  id: number;
  person: Person;
  action: ActivityAction;
  userAgent: string | null;
  createdAt: string;
}

export interface ActivityStats {
  signIns: number;
  registrations: number;
  signOuts: number;
  uniquePeople: number;
}

export interface SecurityEventListItem extends ClientLocation {
  id: number;
  type: SecurityEventType;
  person: Person | null;
  metadata: SecurityEventMetadata;
  userAgent: string | null;
  createdAt: string;
  reviewed: { at: string; by: PersonName } | null;
}

export interface SecurityEventStats {
  newAlerts: number;
  attempts: number;
  changes: number;
}

export interface IpBlockListItem extends AddedBy {
  id: number;
  range: string;
  /** `null`: automatska blokada. */
  reason: string | null;
  source: IpBlockSource;
  expiresAt: string | null;
  hitCount: number;
}

export interface IpExceptionListItem extends AddedBy {
  id: number;
  range: string;
  description: string;
}

export interface SuspiciousAddress {
  /** IPv4 adresa ili IPv6 /64, kao CIDR. */
  range: string;
  countryCode: string | null;
  failedLogins: number;
  blockedRegistrations: number;
  lastAt: string;
  status: SuspiciousAddressStatus;
}

export interface IpAccessStats {
  activeBlocks: number;
  /** U zadnja 24 sata. */
  autoBlocks: number;
  failedLogins: number;
  exceptions: number;
}

export interface AllowedCountryListItem extends AddedBy {
  id: number;
  code: string;
}

export interface RejectedCountry {
  code: string;
  attempts: number;
  lastAt: string;
}

export interface BlockedEmailDomainListItem extends AddedBy {
  id: number;
  domain: string;
  reason: string | null;
  /** Odbijene registracije dok se događaji čuvaju. */
  rejectedCount: number;
  lastRejectedAt: string | null;
}

export interface BlockedEmailDomainCreated {
  domain: string;
  /** Postojeći računi s ovim domenom; oni se i dalje mogu prijaviti. */
  existingUsers: number;
}

export interface RestrictionStats {
  allowedCountries: number;
  rejectedVisits: number;
  blockedDomains: number;
  rejectedRegistrations: number;
}
