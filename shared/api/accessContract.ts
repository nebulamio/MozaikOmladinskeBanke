import type { ActionKey, ScreenKey } from "../access/catalog";
import type { SystemPackageKey } from "../constants/package.const";
import type { AccessAuditType } from "../constants/accessAudit.const";
import type { TeamRole } from "../constants/teamRole.const";
import type { AccountState, Gender, UserField } from "../constants/user.const";
import type { PersonalData } from "./accountContract";
import type { Person } from "./authContract";

/** Jedini izvor za sidebar i dugmad na klijentu. */
export interface MyAccess {
  user: Person;
  isSystemAdmin: boolean;
  actions: ActionKey[];
  screens: ScreenKey[];
}

export interface PackageOption {
  id: number;
  name: string;
  systemKey: SystemPackageKey | null;
}

// Korisnici
export interface UserListItem extends Person {
  state: AccountState;
  isSystemAdmin: boolean;
  /** `null` za račun bez ličnih podataka. */
  gender: Gender | null;
  /** `YYYY-MM-DD`. */
  birthDate: string | null;
  createdAt: string;
  lastLoginAt: string | null;
}

export interface UserDetails extends UserListItem {
  /** Paketi uloga iz timova banaka i dodijeljeni paketi; „Korisnička zona“ se ne navodi, jer je imaju svi. */
  packages: PackageOption[];
  /** System admin iz seeda nema profil. */
  profile: PersonalData | null;
}

export interface CreatedUser {
  id: number;
}

/** Šta je jednom izmjenom dodano, a šta uklonjeno. */
export interface AccessChange<T> {
  added: T[];
  removed: T[];
}

/** Jedna izmjena pristupa ili stanja računa osobe. Nazivi paketa i banaka su oni koji važe danas. */
export interface AccessHistoryItem {
  id: number;
  type: AccessAuditType;
  createdAt: string;
  /** `null`: izmjena nije došla od prijavljene osobe (npr. uvoz). */
  actor: Pick<Person, "firstName" | "lastName"> | null;
  packages: AccessChange<string>;
  actions: AccessChange<ActionKey>;
  banks: AccessChange<string>;
  /** Godina na koju se odnose banke. */
  year: number | null;
  teamRole: TeamRole | null;
  /** Polja promijenjena izmjenom podataka. */
  fields: UserField[];
}

// Paketi
export interface PackageListItem extends PackageOption {
  actionCount: number;
  /** `null` za paket koji imaju svi. */
  userCount: number | null;
}

export interface PackageDetails extends PackageListItem {
  actions: ActionKey[];
}

export interface CreatedPackage {
  id: number;
}

// Osobe i ekrani
export interface UserAccessListItem extends Person {
  /** Isto što i `UserDetails.packages`. */
  packages: PackageOption[];
}

export type PackageWithActions = PackageOption & { actions: ActionKey[] };

export interface UserAccessDetails {
  user: Person;
  /** Dodijeljeni paketi s akcijama, da se vidi odakle dolazi koje pravo; uključuje i paket koji imaju svi. */
  packages: PackageWithActions[];
  /** Paketi uloga koje osoba ima u timovima banaka; samo za prikaz, jer važe za banku i godinu uloge. */
  teamRolePackages: PackageWithActions[];
  directActions: ActionKey[];
  /** Svi paketi koji se dodjeljuju; sistemskih među njima nema. */
  assignablePackages: PackageWithActions[];
}
