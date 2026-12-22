export const ErrorKey = {
  COMMON: {
    BAD_REQUEST: "COMMON_BAD_REQUEST",
    API_ROUTE_NOT_FOUND: "COMMON_API_ROUTE_NOT_FOUND",
    INTERNAL_SERVER_ERROR: "COMMON_INTERNAL_SERVER_ERROR",
  },
} as const;

type ErrorKeyMap = typeof ErrorKey;
/** Unija svih vrijednosti iz svih grupa. */
export type ErrorKeyValue = {
  [Group in keyof ErrorKeyMap]: ErrorKeyMap[Group][keyof ErrorKeyMap[Group]];
}[keyof ErrorKeyMap];
