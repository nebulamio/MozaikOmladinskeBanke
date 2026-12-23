import { ErrorKey } from "@shared/constants/errorKeys.const";
import { AppError } from "../../errors/AppError";
import { HTTP_STATUS } from "../../errors/httpStatus.const";

export const passwordIncorrect = () =>
  new AppError("Password is incorrect", HTTP_STATUS.BAD_REQUEST, ErrorKey.ACCOUNT.PASSWORD_INCORRECT);

export const systemAdminLocked = () =>
  new AppError("System admin cannot deactivate the account", HTTP_STATUS.FORBIDDEN, ErrorKey.ACCOUNT.SYSTEM_ADMIN_LOCKED);

/** Zahtjev nosi lične podatke za račun koji ih nema, ili obrnuto. */
export const personalDataMismatch = () =>
  new AppError("Personal data does not match the account", HTTP_STATUS.BAD_REQUEST, ErrorKey.COMMON.BAD_REQUEST);
