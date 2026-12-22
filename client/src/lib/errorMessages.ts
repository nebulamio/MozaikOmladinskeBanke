import { ErrorKey, type ErrorKeyValue } from "@shared/constants/errorKeys.const";

// Tip traži poruku za svaki ključ: novi ErrorKey bez poruke ruši tsc.
export const ERROR_MESSAGES: Record<ErrorKeyValue, string> = {
  [ErrorKey.COMMON.BAD_REQUEST]: "Zahtjev nije ispravan. Osvježi stranicu i pokušaj ponovo.",
  [ErrorKey.COMMON.API_ROUTE_NOT_FOUND]: "Tražena adresa ne postoji. Osvježi stranicu i pokušaj ponovo.",
  [ErrorKey.COMMON.INTERNAL_SERVER_ERROR]: "Došlo je do greške. Pokušaj ponovo malo kasnije.",
};
