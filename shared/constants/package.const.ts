export const PACKAGE_NAME_MAX_LENGTH = 80;

/** Gornja granica paketa po osobi; štiti server od neograničenog ulaza. */
export const USER_PACKAGES_MAX = 100;

/** Paketi koje pravi aplikacija; ne mogu se preimenovati ni obrisati. */
export const SYSTEM_PACKAGE = {
  /** Imaju ga svi, bez dodjele; akcije mu mijenja samo system admin. */
  USER_ZONE: "user_zone",
  /** Uvijek ima sve akcije iz kataloga, pa mu se akcije ne mijenjaju. */
  SYSTEM_ADMIN: "system_admin",
} as const;
export type SystemPackageKey = (typeof SYSTEM_PACKAGE)[keyof typeof SYSTEM_PACKAGE];

/** Naziv je podatak u bazi, kao i kod paketa koje pravi admin. */
export const SYSTEM_PACKAGE_NAME: Record<SystemPackageKey, string> = {
  [SYSTEM_PACKAGE.USER_ZONE]: "Korisnička zona",
  [SYSTEM_PACKAGE.SYSTEM_ADMIN]: "System admin",
};
