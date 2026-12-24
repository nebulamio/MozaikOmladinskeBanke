import { ErrorKey } from "@shared/constants/errorKeys.const";
import { AppError } from "../../errors/AppError";
import { HTTP_STATUS } from "../../errors/httpStatus.const";

/** Isti odgovor za nepostojeći račun i pogrešnu lozinku. */
export const invalidCredentials = () =>
  new AppError("Invalid credentials", HTTP_STATUS.UNAUTHORIZED, ErrorKey.AUTH.INVALID_CREDENTIALS);

export const notAuthenticated = () =>
  new AppError("Not authenticated", HTTP_STATUS.UNAUTHORIZED, ErrorKey.AUTH.NOT_AUTHENTICATED);

export const accountSuspended = () =>
  new AppError("Account suspended", HTTP_STATUS.FORBIDDEN, ErrorKey.AUTH.ACCOUNT_SUSPENDED);

export const emailNotVerified = () =>
  new AppError("Email not verified", HTTP_STATUS.FORBIDDEN, ErrorKey.AUTH.EMAIL_NOT_VERIFIED);

export const emailTaken = () => new AppError("Email already registered", HTTP_STATUS.CONFLICT, ErrorKey.AUTH.EMAIL_TAKEN);

export const emailDomainBlocked = () =>
  new AppError("Email domain is blocked", HTTP_STATUS.BAD_REQUEST, ErrorKey.AUTH.EMAIL_DOMAIN_BLOCKED);

export const codeInvalid = () =>
  new AppError("Code is invalid or expired", HTTP_STATUS.BAD_REQUEST, ErrorKey.AUTH.CODE_INVALID);

export const resetLinkInvalid = () =>
  new AppError("Reset link is invalid or expired", HTTP_STATUS.BAD_REQUEST, ErrorKey.AUTH.RESET_LINK_INVALID);

export const profileIncomplete = () =>
  new AppError("Profile is not completed", HTTP_STATUS.FORBIDDEN, ErrorKey.AUTH.PROFILE_INCOMPLETE);

export const profileAlreadyComplete = () =>
  new AppError("Profile is already completed", HTTP_STATUS.CONFLICT, ErrorKey.AUTH.PROFILE_ALREADY_COMPLETE);

export const codeAttemptsExceeded = () =>
  new AppError("Too many wrong codes", HTTP_STATUS.BAD_REQUEST, ErrorKey.AUTH.CODE_ATTEMPTS_EXCEEDED);
