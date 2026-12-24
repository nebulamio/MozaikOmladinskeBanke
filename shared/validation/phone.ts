import { DEFAULT_PHONE_COUNTRY_CODE } from "../constants/user.const";

const INTERNATIONAL_PREFIX = "+";

/** `061 234 567` → `+38761234567`, `00385…` → `+385…`; međunarodni broj ostaje isti. */
export function normalizePhone(input: string): string {
  const compact = input.replace(/[\s\-/().]/g, "");
  if (compact.startsWith("00")) return INTERNATIONAL_PREFIX + compact.slice(2);
  if (compact.startsWith("0")) return DEFAULT_PHONE_COUNTRY_CODE + compact.slice(1);
  return compact;
}
