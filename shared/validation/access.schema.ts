import { z } from "zod";
import { ACTION_KEYS, withViewActions } from "../access/catalog";
import { ErrorKey } from "../constants/errorKeys.const";
import { PACKAGE_NAME_MAX_LENGTH, USER_PACKAGES_MAX } from "../constants/package.const";
import { ACCOUNT_STATE } from "../constants/user.const";
import { bodyIdSchema, idSchema, listQuerySchema, optionalParam } from "./list.schema";
import { requiredText } from "./text";

const KEY = ErrorKey.VALIDATION;

const actionsField = z
  .array(z.enum(ACTION_KEYS, { error: KEY.ACTION_UNKNOWN }), { error: KEY.ACTION_UNKNOWN })
  .max(ACTION_KEYS.length, { error: KEY.ACTION_UNKNOWN })
  .overwrite(withViewActions);

export const userListQuerySchema = listQuerySchema.extend({
  state: optionalParam(z.enum(ACCOUNT_STATE)),
  packageId: optionalParam(idSchema),
  registeredFrom: optionalParam(z.iso.date()),
  registeredTo: optionalParam(z.iso.date()),
});
export type UserListQuery = z.infer<typeof userListQuerySchema>;

export const packageListQuerySchema = listQuerySchema;
export type PackageListQuery = z.infer<typeof packageListQuerySchema>;

/** Isto za novi paket i izmjenu; pregled ekrana se dodaje sam uz bilo koju drugu akciju. */
export const packageSchema = z.object({
  name: requiredText(KEY.PACKAGE_NAME_REQUIRED, KEY.PACKAGE_NAME_TOO_LONG, PACKAGE_NAME_MAX_LENGTH),
  actions: actionsField,
});
export type PackageInput = z.infer<typeof packageSchema>;

export const userAccessListQuerySchema = listQuerySchema.extend({ packageId: optionalParam(idSchema) });
export type UserAccessListQuery = z.infer<typeof userAccessListQuerySchema>;

/** Cijelo novo stanje pristupa osobe. */
export const userAccessSchema = z.object({
  packageIds: z
    .array(bodyIdSchema, { error: KEY.PACKAGE_UNKNOWN })
    .max(USER_PACKAGES_MAX, { error: KEY.PACKAGE_UNKNOWN })
    .overwrite((ids) => [...new Set(ids)]),
  actions: actionsField,
});
export type UserAccessInput = z.infer<typeof userAccessSchema>;
