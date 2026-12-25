import { DEFAULT_PHONE_COUNTRY_CODE, LOCAL_PHONE_PATTERN } from "../constants/user.const";

const INTERNATIONAL_PREFIX = "+";

const LOCAL_WITH_ZERO = `${DEFAULT_PHONE_COUNTRY_CODE}0`;

/** `061 234 567` i `+387 (0)61 234 567` → `+38761234567`, `00385…` → `+385…`; međunarodni broj ostaje isti. */
export function normalizePhone(input: string): string {
  const compact = input.replace(/[\s\-/().]/g, "");
  const phone = compact.startsWith("00") ? INTERNATIONAL_PREFIX + compact.slice(2) : compact;
  if (phone.startsWith("0")) return DEFAULT_PHONE_COUNTRY_CODE + phone.slice(1);
  if (phone.startsWith(LOCAL_WITH_ZERO)) return DEFAULT_PHONE_COUNTRY_CODE + phone.slice(LOCAL_WITH_ZERO.length);
  return phone;
}

/** Broj iz BiH mora imati sve cifre; strani broj provjerava samo međunarodni oblik. */
export const hasFullLocalNumber = (phone: string): boolean =>
  !phone.startsWith(DEFAULT_PHONE_COUNTRY_CODE) || LOCAL_PHONE_PATTERN.test(phone);
