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
