import { ErrorKey } from "@shared/constants/errorKeys.const";
import { AppError } from "../../errors/AppError";
import { HTTP_STATUS } from "../../errors/httpStatus.const";

export const passwordIncorrect = () =>
  new AppError("Password is incorrect", HTTP_STATUS.BAD_REQUEST, ErrorKey.ACCOUNT.PASSWORD_INCORRECT);

export const systemAdminLocked = () =>
  new AppError("System admin cannot deactivate the account", HTTP_STATUS.FORBIDDEN, ErrorKey.ACCOUNT.SYSTEM_ADMIN_LOCKED);
