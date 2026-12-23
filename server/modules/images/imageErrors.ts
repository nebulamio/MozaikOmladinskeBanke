import { ErrorKey } from "@shared/constants/errorKeys.const";
import { AppError } from "../../errors/AppError";
import { HTTP_STATUS } from "../../errors/httpStatus.const";

type NotFoundStatus = typeof HTTP_STATUS.NOT_FOUND | typeof HTTP_STATUS.BAD_REQUEST;

/** 404 kad se traži sama slika, 400 kad sadržaj pokazuje na sliku koje nema. */
export const imageNotFound = (status: NotFoundStatus) =>
  new AppError("Image not found", status, ErrorKey.IMAGE.NOT_FOUND);
export const imageNotSupported = () =>
  new AppError("Image is not supported", HTTP_STATUS.BAD_REQUEST, ErrorKey.IMAGE.NOT_SUPPORTED);
export const imageTooLarge = () =>
  new AppError("Image is too large", HTTP_STATUS.PAYLOAD_TOO_LARGE, ErrorKey.IMAGE.TOO_LARGE);
