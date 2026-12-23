import {
  PASSWORD_MAX_BYTES,
  PASSWORD_MIN_LENGTH,
  PASSWORD_RULE,
  PASSWORD_RULE_PATTERN,
  type PasswordRule,
} from "../constants/password.const";

/** Ispunjenost svakog pravila; FE iz ovoga crta oznake ispod polja, server odbija slabu lozinku. */
export function checkPasswordRules(password: string): Record<PasswordRule, boolean> {
  return {
    [PASSWORD_RULE.MIN_LENGTH]: password.length >= PASSWORD_MIN_LENGTH,
    [PASSWORD_RULE.UPPERCASE]: PASSWORD_RULE_PATTERN[PASSWORD_RULE.UPPERCASE].test(password),
    [PASSWORD_RULE.LOWERCASE]: PASSWORD_RULE_PATTERN[PASSWORD_RULE.LOWERCASE].test(password),
    [PASSWORD_RULE.DIGIT]: PASSWORD_RULE_PATTERN[PASSWORD_RULE.DIGIT].test(password),
    [PASSWORD_RULE.SPECIAL]: PASSWORD_RULE_PATTERN[PASSWORD_RULE.SPECIAL].test(password),
  };
}

export function isPasswordStrong(password: string): boolean {
  return Object.values(checkPasswordRules(password)).every(Boolean);
}

/** Dužina u UTF-8 bajtovima, bez zavisnosti od DOM-a i Node-a (npr. `č` je 2 bajta). */
function utf8ByteLength(value: string): number {
  let bytes = 0;
  for (const char of value) {
    const codePoint = char.codePointAt(0) ?? 0;
    if (codePoint <= 0x7f) bytes += 1;
    else if (codePoint <= 0x7ff) bytes += 2;
    else if (codePoint <= 0xffff) bytes += 3;
    else bytes += 4;
  }
  return bytes;
}

export function isPasswordTooLong(password: string): boolean {
  return utf8ByteLength(password) > PASSWORD_MAX_BYTES;
}
