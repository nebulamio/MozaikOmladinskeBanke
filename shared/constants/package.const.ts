import { TEAM_ROLE } from "./teamRole.const";

export const PACKAGE_NAME_MAX_LENGTH = 80;

/** Gornja granica paketa po osobi; štiti server od neograničenog ulaza. */
export const USER_PACKAGES_MAX = 100;

/** Paketi koje pravi aplikacija; ne mogu se preimenovati ni obrisati. */
export const SYSTEM_PACKAGE = {
  /** Imaju ga svi, bez dodjele; akcije mu mijenja samo system admin. */
  USER_ZONE: "user_zone",
  /** Po jedan paket za svaku ulogu u timu banke; ključ paketa je ključ uloge. Ne dodjeljuje se ručno. */
  ...TEAM_ROLE,
} as const;
export type SystemPackageKey = (typeof SYSTEM_PACKAGE)[keyof typeof SYSTEM_PACKAGE];

/** Naziv je podatak u bazi, kao i kod paketa koje pravi admin. */
export const SYSTEM_PACKAGE_NAME: Record<SystemPackageKey, string> = {
  [SYSTEM_PACKAGE.USER_ZONE]: "Korisnička zona",
  [SYSTEM_PACKAGE.ASSISTANT]: "Asistent ili asistentica",
  [SYSTEM_PACKAGE.COORDINATOR]: "Koordinator ili koordinatorica",
  [SYSTEM_PACKAGE.LEADER]: "Voditelj ili voditeljica",
  [SYSTEM_PACKAGE.ADVISOR]: "Savjetnik ili savjetnica",
};
