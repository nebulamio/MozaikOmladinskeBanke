import { ErrorKey } from "@shared/constants/errorKeys.const";
import { AppError } from "../../../errors/AppError";
import { HTTP_STATUS } from "../../../errors/httpStatus.const";

export const alreadyMember = () =>
  new AppError("Person is already in this team", HTTP_STATUS.CONFLICT, ErrorKey.BANK_TEAM.ALREADY_MEMBER);

export const teamMemberNotFound = () =>
  new AppError("Person is not in this team", HTTP_STATUS.NOT_FOUND, ErrorKey.BANK_TEAM.MEMBER_NOT_FOUND);

export const teamRoleConflict = () =>
  new AppError("Person has another role this year", HTTP_STATUS.CONFLICT, ErrorKey.BANK_TEAM.ROLE_CONFLICT);

export const oneBankRole = () =>
  new AppError("Role is limited to one bank per year", HTTP_STATUS.CONFLICT, ErrorKey.BANK_TEAM.ONE_BANK_ROLE);

export const personNotActive = () =>
  new AppError("Person's account is not active", HTTP_STATUS.CONFLICT, ErrorKey.BANK_TEAM.PERSON_NOT_ACTIVE);
