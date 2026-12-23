import type { ActionKey, ScreenKey } from "../access/catalog";
import type { SystemPackageKey } from "../constants/package.const";
import type { AccountState, Gender } from "../constants/user.const";
import type { CurrentUser } from "./authContract";

/** Jedini izvor za sidebar i dugmad na klijentu. */
export interface MyAccess {
  user: CurrentUser;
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
export interface UserListItem extends CurrentUser {
  state: AccountState;
  isSystemAdmin: boolean;
  /** Dodijeljeni paketi; „Korisnička zona“ se ne navodi, jer je imaju svi. */
  packages: PackageOption[];
  createdAt: string;
}

export interface UserDetails extends UserListItem {
  lastLoginAt: string | null;
  /** System admin iz seeda nema profil. */
  profile: { phone: string; city: string; birthDate: string; gender: Gender } | null;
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
export interface UserAccessListItem extends CurrentUser {
  packages: PackageOption[];
  directActionCount: number;
}

export interface UserAccessDetails {
  user: CurrentUser;
  /** Dodijeljeni paketi s akcijama, da se vidi odakle dolazi koje pravo; uključuje i paket koji imaju svi. */
  packages: (PackageOption & { actions: ActionKey[] })[];
  directActions: ActionKey[];
  /** Svi paketi koji se dodjeljuju; sistemskih među njima nema. */
  assignablePackages: (PackageOption & { actions: ActionKey[] })[];
}
