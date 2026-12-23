import { ErrorKey } from "@shared/constants/errorKeys.const";
import { AppError } from "../../errors/AppError";
import { HTTP_STATUS } from "../../errors/httpStatus.const";

export const packageNameTaken = () =>
  new AppError("Package name is already taken", HTTP_STATUS.CONFLICT, ErrorKey.PACKAGE.NAME_TAKEN);

export const packageInUse = () =>
  new AppError("Package is assigned to users", HTTP_STATUS.CONFLICT, ErrorKey.PACKAGE.IN_USE);
