import { ErrorKey, type ErrorKeyValue } from "@shared/constants/errorKeys.const";

// Izvorni katalog. `satisfies` traži poruku za svaki ErrorKey: novi ključ bez poruke ruši tsc.
// Brojevi u porukama dolaze iz konstanti (`interpolationDefaults.ts`), nikad upisani ovdje.
export const errors = {
  [ErrorKey.COMMON.BAD_REQUEST]: "Zahtjev nije ispravan. Osvježi stranicu i pokušaj ponovo.",
  [ErrorKey.COMMON.VALIDATION_FAILED]: "Popravi označena polja.",
  [ErrorKey.COMMON.REQUEST_ORIGIN_REJECTED]: "Zahtjev je odbijen. Osvježi stranicu i pokušaj ponovo.",
  [ErrorKey.COMMON.TOO_MANY_REQUESTS]: "Previše pokušaja. Pokušaj ponovo kasnije.",
  [ErrorKey.COMMON.API_ROUTE_NOT_FOUND]: "Tražena adresa ne postoji. Osvježi stranicu i pokušaj ponovo.",
  [ErrorKey.COMMON.INTERNAL_SERVER_ERROR]: "Došlo je do greške. Pokušaj ponovo malo kasnije.",

  [ErrorKey.AUTH.NOT_AUTHENTICATED]: "Prijava je istekla. Prijavi se ponovo.",
  [ErrorKey.AUTH.INVALID_CREDENTIALS]: "Email ili lozinka nisu ispravni.",
  [ErrorKey.AUTH.ACCOUNT_SUSPENDED]: "Račun je suspendovan. Obrati se Fondaciji Mozaik.",
  [ErrorKey.AUTH.EMAIL_NOT_VERIFIED]: "Email još nije potvrđen. Upiši kod koji je stigao na email.",
  [ErrorKey.AUTH.EMAIL_TAKEN]: "Račun s ovim emailom već postoji. Prijavi se ili promijeni lozinku.",
  [ErrorKey.AUTH.EMAIL_DOMAIN_BLOCKED]: "S ovog email domena registracija nije moguća. Upiši drugi email.",
  [ErrorKey.AUTH.CODE_INVALID]: "Kod nije ispravan ili je istekao. Provjeri kod ili zatraži novi.",
  [ErrorKey.AUTH.CODE_ATTEMPTS_EXCEEDED]: "Previše pogrešnih unosa. Sačekaj {{verifyWaitMinutes}} minuta, pa zatraži novi kod.",

  [ErrorKey.VALIDATION.FIRST_NAME_REQUIRED]: "Upiši ime.",
  [ErrorKey.VALIDATION.LAST_NAME_REQUIRED]: "Upiši prezime.",
  [ErrorKey.VALIDATION.NAME_TOO_LONG]: "Upisano je predugo. Skrati unos.",
  [ErrorKey.VALIDATION.EMAIL_REQUIRED]: "Upiši email.",
  [ErrorKey.VALIDATION.EMAIL_INVALID]: "Email nije ispravan.",
  [ErrorKey.VALIDATION.PASSWORD_REQUIRED]: "Upiši lozinku.",
  [ErrorKey.VALIDATION.PASSWORD_TOO_WEAK]: "Lozinka ne ispunjava sve uslove.",
  [ErrorKey.VALIDATION.PASSWORD_TOO_LONG]: "Lozinka je preduga. Upiši kraću.",
  [ErrorKey.VALIDATION.PASSWORD_CONFIRMATION_REQUIRED]: "Ponovi lozinku.",
  [ErrorKey.VALIDATION.PASSWORDS_DO_NOT_MATCH]: "Lozinke se ne poklapaju.",
  [ErrorKey.VALIDATION.PHONE_REQUIRED]: "Upiši broj telefona.",
  [ErrorKey.VALIDATION.PHONE_INVALID]: "Broj telefona nije ispravan.",
  [ErrorKey.VALIDATION.CITY_REQUIRED]: "Upiši grad.",
  [ErrorKey.VALIDATION.CITY_TOO_LONG]: "Naziv grada je predug. Upiši kraći naziv.",
  [ErrorKey.VALIDATION.BIRTH_DATE_REQUIRED]: "Izaberi dan, mjesec i godinu.",
  [ErrorKey.VALIDATION.BIRTH_DATE_INVALID]: "Taj datum ne postoji.",
  [ErrorKey.VALIDATION.AGE_BELOW_MINIMUM]: "Registracija je moguća od {{minAge}} godina.",
  [ErrorKey.VALIDATION.GENDER_REQUIRED]: "Izaberi spol.",
  [ErrorKey.VALIDATION.SOCIAL_CATEGORY_REQUIRED]: "Izaberi bar jednu opciju ili „Ništa od navedenog“.",
  [ErrorKey.VALIDATION.SOCIAL_CATEGORY_NONE_EXCLUSIVE]: "„Ništa od navedenog“ se ne može birati uz druge opcije.",
  [ErrorKey.VALIDATION.TERMS_REQUIRED]: "Prihvati uslove korištenja i politiku privatnosti.",
  [ErrorKey.VALIDATION.CODE_INCOMPLETE]: "Upiši sve cifre koda iz emaila.",
} satisfies Record<ErrorKeyValue, string>;
