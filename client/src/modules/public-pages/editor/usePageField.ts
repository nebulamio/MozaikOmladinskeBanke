import { useController } from "react-hook-form";
import { ErrorKey } from "@shared/constants/errorKeys.const";
import { getErrorMessage, getFieldErrorMessage } from "../../../i18n/errorMessage";

/** Polje u uređivanju stranice i njegova poruka. */
export function usePageField(name: string) {
  const { field, fieldState } = useController({ name });
  const message = getFieldErrorMessage(fieldState.error?.message);
  // Greška duboko u formatiranom tekstu nema poruku na samom polju.
  const error = fieldState.error ? (message ?? getErrorMessage(ErrorKey.VALIDATION.TEXT_UNSUPPORTED)) : undefined;
  return { field, error };
}
