import { isErrorKey, type ErrorKeyValue } from "@shared/constants/errorKeys.const";
import { i18n } from "./index";
import { I18N_NAMESPACE } from "./namespaces";

/** Poruka za ErrorKey na trenutnom jeziku. Jedini put kojim greška dolazi do ekrana. */
export function getErrorMessage(key: ErrorKeyValue): string {
  return i18n.t(key, { ns: I18N_NAMESPACE.ERRORS });
}

/** Poruka uz polje; zod kao tekst greške nosi ErrorKey. */
export function getFieldErrorMessage(message: string | undefined): string | undefined {
  return message !== undefined && isErrorKey(message) ? getErrorMessage(message) : undefined;
}
