import { z } from "zod";
import { BANK_YEAR_MAX, BANK_YEAR_MIN } from "../constants/bank.const";
import { ErrorKey } from "../constants/errorKeys.const";
import { TEAM_ROLE } from "../constants/teamRole.const";
import { bankYearParamsSchema } from "./bankYear.schema";
import { bodyIdSchema, idSchema, listQuerySchema, optionalParam } from "./list.schema";

const KEY = ErrorKey.VALIDATION;

/** Filter „Bez banke“: osobe koje u izabranoj godini nisu ni u jednom timu. */
export const NO_BANK = "none";

/** Tim i Ljudi uvijek pokazuju jednu godinu. */
export const yearQuerySchema = z.object({ year: z.coerce.number().int().min(BANK_YEAR_MIN).max(BANK_YEAR_MAX) });

export const bankPeopleListQuerySchema = listQuerySchema.extend({
  ...yearQuerySchema.shape,
  bank: optionalParam(z.union([z.literal(NO_BANK), idSchema])),
  teamRole: optionalParam(z.enum(TEAM_ROLE)),
});
export type BankPeopleListQuery = z.infer<typeof bankPeopleListQuerySchema>;

/** Osoba dobija ulogu u banci i godini iz adrese. */
export const bankTeamMemberSchema = z.object({
  userId: z.number({ error: KEY.PERSON_REQUIRED }).pipe(bodyIdSchema),
  teamRole: z.enum(TEAM_ROLE, { error: KEY.TEAM_ROLE_REQUIRED }),
});
export type BankTeamMemberInput = z.infer<typeof bankTeamMemberSchema>;

export const bankTeamMemberParamsSchema = bankYearParamsSchema.extend({ userId: idSchema });
