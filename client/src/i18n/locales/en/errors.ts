import { ErrorKey } from "@shared/constants/errorKeys.const";
import type { errors as bsErrors } from "../bs/errors";

// Mora imati iste ključeve kao `bs`: ključ koji fali ili je višak ruši tsc.
export const errors: typeof bsErrors = {
  [ErrorKey.COMMON.BAD_REQUEST]: "The request is not valid. Refresh the page and try again.",
  [ErrorKey.COMMON.VALIDATION_FAILED]: "Fix the highlighted fields.",
  [ErrorKey.COMMON.REQUEST_ORIGIN_REJECTED]: "The request was rejected. Refresh the page and try again.",
  [ErrorKey.COMMON.TOO_MANY_REQUESTS]: "Too many attempts. Try again later.",
  [ErrorKey.COMMON.API_ROUTE_NOT_FOUND]: "The requested address does not exist. Refresh the page and try again.",
  [ErrorKey.COMMON.INTERNAL_SERVER_ERROR]: "Something went wrong. Try again a little later.",

  [ErrorKey.AUTH.NOT_AUTHENTICATED]: "Your session has expired. Sign in again.",
  [ErrorKey.AUTH.INVALID_CREDENTIALS]: "The email or password is incorrect.",
  [ErrorKey.AUTH.ACCOUNT_SUSPENDED]: "The account is suspended. Contact the Mozaik Foundation.",
  [ErrorKey.AUTH.EMAIL_NOT_VERIFIED]: "The email is not verified yet. Enter the code sent to your email.",
  [ErrorKey.AUTH.EMAIL_TAKEN]: "An account with this email already exists. Sign in or change your password.",
  [ErrorKey.AUTH.EMAIL_DOMAIN_BLOCKED]: "Registration is not possible from this email domain. Enter a different email.",
  [ErrorKey.AUTH.CODE_INVALID]: "The code is incorrect or has expired. Check the code or request a new one.",
  [ErrorKey.AUTH.CODE_ATTEMPTS_EXCEEDED]: "Too many incorrect entries. Wait {{verifyWaitMinutes}} minutes, then request a new code.",

  [ErrorKey.VALIDATION.FIRST_NAME_REQUIRED]: "Enter your first name.",
  [ErrorKey.VALIDATION.LAST_NAME_REQUIRED]: "Enter your last name.",
  [ErrorKey.VALIDATION.NAME_TOO_LONG]: "The entry is too long. Shorten it.",
  [ErrorKey.VALIDATION.EMAIL_REQUIRED]: "Enter your email.",
  [ErrorKey.VALIDATION.EMAIL_INVALID]: "The email is not valid.",
  [ErrorKey.VALIDATION.PASSWORD_REQUIRED]: "Enter a password.",
  [ErrorKey.VALIDATION.PASSWORD_TOO_WEAK]: "The password does not meet all the requirements.",
  [ErrorKey.VALIDATION.PASSWORD_TOO_LONG]: "The password is too long. Enter a shorter one.",
  [ErrorKey.VALIDATION.PASSWORD_CONFIRMATION_REQUIRED]: "Repeat the password.",
  [ErrorKey.VALIDATION.PASSWORDS_DO_NOT_MATCH]: "The passwords do not match.",
  [ErrorKey.VALIDATION.PHONE_REQUIRED]: "Enter your phone number.",
  [ErrorKey.VALIDATION.PHONE_INVALID]: "The phone number is not valid.",
  [ErrorKey.VALIDATION.CITY_REQUIRED]: "Enter your city.",
  [ErrorKey.VALIDATION.CITY_TOO_LONG]: "The city name is too long. Enter a shorter name.",
  [ErrorKey.VALIDATION.BIRTH_DATE_REQUIRED]: "Select the day, month and year.",
  [ErrorKey.VALIDATION.BIRTH_DATE_INVALID]: "That date does not exist.",
  [ErrorKey.VALIDATION.AGE_BELOW_MINIMUM]: "You must be at least {{minAge}} years old to register.",
  [ErrorKey.VALIDATION.GENDER_REQUIRED]: "Select a gender.",
  [ErrorKey.VALIDATION.SOCIAL_CATEGORY_REQUIRED]: "Select at least one option or “None of the above”.",
  [ErrorKey.VALIDATION.SOCIAL_CATEGORY_NONE_EXCLUSIVE]: "“None of the above” cannot be selected with other options.",
  [ErrorKey.VALIDATION.TERMS_REQUIRED]: "Accept the terms of use and the privacy policy.",
  [ErrorKey.VALIDATION.CODE_INCOMPLETE]: "Enter all the digits of the code from the email.",
};
