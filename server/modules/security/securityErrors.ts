import { ErrorKey, type ErrorKeyValue } from "@shared/constants/errorKeys.const";
import { AppError } from "../../errors/AppError";
import { HTTP_STATUS } from "../../errors/httpStatus.const";

const KEY = ErrorKey.SECURITY;

const forbidden = (message: string, key: ErrorKeyValue) => () => new AppError(message, HTTP_STATUS.FORBIDDEN, key);
const badRequest = (message: string, key: ErrorKeyValue) => () => new AppError(message, HTTP_STATUS.BAD_REQUEST, key);
const notFound = (message: string, key: ErrorKeyValue) => () => new AppError(message, HTTP_STATUS.NOT_FOUND, key);
const conflict = (message: string, key: ErrorKeyValue) => () => new AppError(message, HTTP_STATUS.CONFLICT, key);

export const addressRejected = forbidden("Access from this address is blocked", KEY.ADDRESS_REJECTED);
export const countryRejected = forbidden("Access from this country is not allowed", KEY.COUNTRY_REJECTED);

export const eventNotFound = notFound("Security event not found", KEY.EVENT_NOT_FOUND);
export const eventNotReviewable = badRequest("Security event cannot be reviewed", KEY.EVENT_NOT_REVIEWABLE);

export const blockNotFound = notFound("Block not found", KEY.BLOCK_NOT_FOUND);
export const blockAlreadyExists = conflict("Range is already blocked", KEY.BLOCK_ALREADY_EXISTS);
export const blockOwnAddress = badRequest("Cannot block own address", KEY.BLOCK_OWN_ADDRESS);
export const exceptionNotFound = notFound("Exception not found", KEY.EXCEPTION_NOT_FOUND);
export const exceptionOwnAccess = badRequest("Change would lock out its author", KEY.EXCEPTION_OWN_ACCESS);
export const exceptionAlreadyExists = conflict("Exception already exists", KEY.EXCEPTION_ALREADY_EXISTS);

export const countryNotFound = notFound("Country is not on the list", KEY.COUNTRY_NOT_FOUND);
export const countryAlreadyAllowed = conflict("Country is already allowed", KEY.COUNTRY_ALREADY_ALLOWED);
export const countryAlwaysAllowed = badRequest("Country cannot be removed", KEY.COUNTRY_ALWAYS_ALLOWED);
export const countryOwnLocation = badRequest("Cannot remove the country of the request", KEY.COUNTRY_OWN_LOCATION);

export const domainNotFound = notFound("Blocked domain not found", KEY.DOMAIN_NOT_FOUND);
export const domainAlreadyBlocked = conflict("Domain is already blocked", KEY.DOMAIN_ALREADY_BLOCKED);
