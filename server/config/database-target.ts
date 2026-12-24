const LOCAL_HOSTS = ["localhost", "127.0.0.1"];
/** Parametar `host` u adresi nadjačava host iz nje, pa se takva adresa ne računa kao lokalna. */
const HOST_PARAMETER = "host";
export const CONFIRMATION_VARIABLE = "CONFIRM_DATABASE";

export function isLocalDatabase(databaseUrl: string): boolean {
  const url = new URL(databaseUrl);
  return LOCAL_HOSTS.includes(url.hostname) && !url.searchParams.has(HOST_PARAMETER);
}

/** Bazu koju koriste i drugi smije mijenjati samo komanda u kojoj piše njen naziv, da `.env` ne odvede migraciju na nju slučajno. */
export function assertDatabaseConfirmed(databaseUrl: string, confirmation = process.env[CONFIRMATION_VARIABLE]): void {
  if (isLocalDatabase(databaseUrl)) return;
  const name = decodeURIComponent(new URL(databaseUrl).pathname.slice(1));
  // Adresa bez naziva baze se ne može potvrditi praznom vrijednošću.
  if (name !== "" && confirmation === name) return;
  throw new Error(
    `"${name}" is a shared database, so nothing was changed. If you are allowed to change it, run: ${CONFIRMATION_VARIABLE}=${name} npm run <command>`,
  );
}
