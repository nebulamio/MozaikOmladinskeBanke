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

export const ticketNotFound = () =>
  new AppError("Support ticket not found", HTTP_STATUS.NOT_FOUND, ErrorKey.SUPPORT.TICKET_NOT_FOUND);
export const attachmentNotFound = () =>
  new AppError("Support attachment not found", HTTP_STATUS.NOT_FOUND, ErrorKey.SUPPORT.ATTACHMENT_NOT_FOUND);
export const assigneeUnavailable = () =>
  new AppError("Assignee cannot work on support tickets", HTTP_STATUS.BAD_REQUEST, ErrorKey.SUPPORT.ASSIGNEE_UNAVAILABLE);
export const notesChangedElsewhere = () =>
  new AppError("Ticket notes were changed by someone else", HTTP_STATUS.CONFLICT, ErrorKey.SUPPORT.NOTES_VERSION_CONFLICT);
