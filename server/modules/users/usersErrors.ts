import { ErrorKey } from "@shared/constants/errorKeys.const";
import { AppError } from "../../errors/AppError";
import { HTTP_STATUS } from "../../errors/httpStatus.const";

export const userNotFound = () => new AppError("User not found", HTTP_STATUS.NOT_FOUND, ErrorKey.USER.NOT_FOUND);
