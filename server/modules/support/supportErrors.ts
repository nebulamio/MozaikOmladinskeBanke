import { ErrorKey } from "@shared/constants/errorKeys.const";
import { AppError } from "../../errors/AppError";
import { HTTP_STATUS } from "../../errors/httpStatus.const";

export const attachmentTooLarge = () =>
  new AppError("Attachment is too large", HTTP_STATUS.PAYLOAD_TOO_LARGE, ErrorKey.SUPPORT.ATTACHMENT_TOO_LARGE);
export const tooManyAttachments = () =>
  new AppError("Too many attachments", HTTP_STATUS.BAD_REQUEST, ErrorKey.SUPPORT.TOO_MANY_ATTACHMENTS);
/** Forma iz aplikacije ovo ne može poslati, jer polja imaju `maxLength`. */
export const formFieldTooLong = () =>
  new AppError("Form field is too long", HTTP_STATUS.BAD_REQUEST, ErrorKey.COMMON.BAD_REQUEST);
