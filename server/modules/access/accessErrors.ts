import { ErrorKey } from "@shared/constants/errorKeys.const";
import { AppError } from "../../errors/AppError";
import { HTTP_STATUS } from "../../errors/httpStatus.const";

export const forbidden = () => new AppError("Action not allowed", HTTP_STATUS.FORBIDDEN, ErrorKey.ACCESS.FORBIDDEN);

export const ownAccess = () =>
  new AppError("Own access cannot be changed", HTTP_STATUS.FORBIDDEN, ErrorKey.ACCESS.OWN_ACCESS);

export const actionNotHeld = () =>
  new AppError("Actor does not hold this action", HTTP_STATUS.FORBIDDEN, ErrorKey.ACCESS.ACTION_NOT_HELD);

export const lastSystemAdmin = () =>
  new AppError("Last system admin cannot be removed", HTTP_STATUS.CONFLICT, ErrorKey.ACCESS.LAST_SYSTEM_ADMIN);

export const systemAdminOnly = () =>
  new AppError("Only a system admin may do this", HTTP_STATUS.FORBIDDEN, ErrorKey.ACCESS.SYSTEM_ADMIN_ONLY);

export const ownAccount = () =>
  new AppError("Own account status cannot be changed", HTTP_STATUS.FORBIDDEN, ErrorKey.USER.OWN_ACCOUNT);

export const packageNotFound = () =>
  new AppError("Package not found", HTTP_STATUS.NOT_FOUND, ErrorKey.PACKAGE.NOT_FOUND);

export const packageSystemLocked = () =>
  new AppError("System package cannot be changed", HTTP_STATUS.CONFLICT, ErrorKey.PACKAGE.SYSTEM_LOCKED);

export const packageUnknown = () =>
  new AppError("Unknown package", HTTP_STATUS.BAD_REQUEST, ErrorKey.VALIDATION.PACKAGE_UNKNOWN);
