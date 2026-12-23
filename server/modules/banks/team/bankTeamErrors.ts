import { ErrorKey, type ErrorKeyValue } from "@shared/constants/errorKeys.const";
import { AppError } from "../../../errors/AppError";
import { HTTP_STATUS } from "../../../errors/httpStatus.const";

/** `reason` dolazi iz zajedničkih pravila (`shared/access/teamRules.ts`). */
export const cannotJoinTeam = (reason: ErrorKeyValue) =>
  new AppError("Person cannot join this team", HTTP_STATUS.CONFLICT, reason);

export const teamMemberNotFound = () =>
  new AppError("Person is not in this team", HTTP_STATUS.NOT_FOUND, ErrorKey.BANK_TEAM.MEMBER_NOT_FOUND);

export const personNotActive = () =>
  new AppError("Person's account is not active", HTTP_STATUS.CONFLICT, ErrorKey.BANK_TEAM.PERSON_NOT_ACTIVE);
