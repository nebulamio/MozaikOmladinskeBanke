import { z } from "zod";
import { USER_BANKS_MAX } from "../constants/bank.const";
import { ErrorKey } from "../constants/errorKeys.const";
import { yearQuerySchema } from "./bankTeam.schema";
import { bodyYearSchema } from "./bankYear.schema";
import { bodyIdSchema, idSchema, listQuerySchema, optionalParam } from "./list.schema";

const KEY = ErrorKey.VALIDATION;

export const userBanksListQuerySchema = listQuerySchema.extend({
  ...yearQuerySchema.shape,
  /** Osobe koje imaju ovu banku, dodijeljenu ili kroz tim. */
  bank: optionalParam(idSchema),
});
export type UserBanksListQuery = z.infer<typeof userBanksListQuerySchema>;

/** Cijelo novo stanje dodijeljenih banaka za jednu godinu. */
export const userBanksSchema = z.object({
  year: bodyYearSchema,
  bankIds: z
    .array(bodyIdSchema, { error: KEY.BANK_REQUIRED })
    .max(USER_BANKS_MAX, { error: KEY.TOO_MANY_BANKS })
    .overwrite((ids) => [...new Set(ids)]),
});
export type UserBanksInput = z.infer<typeof userBanksSchema>;
