import { AUTH_CODE_LENGTH, AUTH_CODE_PURPOSE } from "@shared/constants/authCode.const";
import { LOCALES, type Locale } from "@shared/constants/locale.const";
import { NOTIFICATION_VARIABLE, type SuppliedVariable } from "@shared/constants/notification.const";

const exampleCode = (length: number) => "1234567890".slice(0, length);

const CODES = {
  [NOTIFICATION_VARIABLE.VERIFICATION_CODE]: exampleCode(AUTH_CODE_LENGTH[AUTH_CODE_PURPOSE.EMAIL_VERIFICATION]),
  [NOTIFICATION_VARIABLE.RESET_CODE]: exampleCode(AUTH_CODE_LENGTH[AUTH_CODE_PURPOSE.PASSWORD_RESET]),
  [NOTIFICATION_VARIABLE.RESET_LINK]: "https://primjer.ba/nova-lozinka?link=primjer",
};

/** Podaci u pregledu emaila; nisu od stvarne osobe. */
export const EXAMPLE_VALUES: Record<Locale, Record<SuppliedVariable, string>> = {
  [LOCALES.BS]: { ...CODES, [NOTIFICATION_VARIABLE.RECIPIENT_NAME]: "Ime Prezime" },
  [LOCALES.EN]: { ...CODES, [NOTIFICATION_VARIABLE.RECIPIENT_NAME]: "First Last" },
};
