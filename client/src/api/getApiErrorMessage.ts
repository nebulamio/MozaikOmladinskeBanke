import { ErrorKey } from "@shared/constants/errorKeys.const";
import { i18n } from "../i18n";
import { getErrorMessage } from "../i18n/errorMessage";
import { ApiError, NetworkError } from "./apiError";

/** Poruka za bilo koju grešku API poziva, na trenutnom jeziku. */
export function getApiErrorMessage(error: unknown): string {
  if (error instanceof NetworkError) return i18n.t("error.network");
  if (error instanceof ApiError) return getErrorMessage(error.errorKey);
  return getErrorMessage(ErrorKey.COMMON.INTERNAL_SERVER_ERROR);
}
