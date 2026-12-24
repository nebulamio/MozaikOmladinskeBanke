import { z } from "zod";
import { BANK_YEAR_MAX, BANK_YEAR_MIN } from "../constants/bank.const";
import { ErrorKey } from "../constants/errorKeys.const";
import { BULK_TEAM_BANKS_MAX, BULK_TEAM_PEOPLE_MAX, TEAM_ROLE } from "../constants/teamRole.const";
import { bankYearParamsSchema, bodyYearSchema } from "./bankYear.schema";
import { bodyIdSchema, idSchema, listQuerySchema, optionalParam } from "./list.schema";

const KEY = ErrorKey.VALIDATION;

/** Tim i Ljudi uvijek pokazuju jednu godinu. */
export const yearQuerySchema = z.object({ year: z.coerce.number().int().min(BANK_YEAR_MIN).max(BANK_YEAR_MAX) });

/** Osobe koje su te godine u nekoj banci. */
export const bankPeopleListQuerySchema = listQuerySchema.extend({
  ...yearQuerySchema.shape,
  bank: optionalParam(idSchema),
  teamRole: optionalParam(z.enum(TEAM_ROLE)),
});
export type BankPeopleListQuery = z.infer<typeof bankPeopleListQuerySchema>;

/** Sve osobe koje se mogu dodati u tim. */
export const teamCandidatesQuerySchema = listQuerySchema.extend(yearQuerySchema.shape);
export type TeamCandidatesQuery = z.infer<typeof teamCandidatesQuerySchema>;

/** Osoba dobija ulogu u banci i godini iz adrese. */
export const bankTeamMemberSchema = z.object({
  userId: z.number({ error: KEY.PERSON_REQUIRED }).pipe(bodyIdSchema),
  teamRole: z.enum(TEAM_ROLE, { error: KEY.TEAM_ROLE_REQUIRED }),
});
export type BankTeamMemberInput = z.infer<typeof bankTeamMemberSchema>;

export const bankTeamMemberParamsSchema = bankYearParamsSchema.extend({ userId: idSchema });

const uniqueIds = (ids: number[]) => [...new Set(ids)];

/** Izabrane osobe i banke, za grupnu dodjelu i za uklanjanje. */
export const bulkTeamSchema = z.object({
  year: bodyYearSchema,
  userIds: z
    .array(bodyIdSchema, { error: KEY.PERSON_REQUIRED })
    .min(1, { error: KEY.PERSON_REQUIRED })
    .max(BULK_TEAM_PEOPLE_MAX, { error: KEY.TOO_MANY_PEOPLE })
    .overwrite(uniqueIds),
  bankIds: z
    .array(bodyIdSchema, { error: KEY.BANK_REQUIRED })
    .min(1, { error: KEY.BANK_REQUIRED })
    .max(BULK_TEAM_BANKS_MAX, { error: KEY.TOO_MANY_BANKS })
    .overwrite(uniqueIds),
});
export type BulkTeamChange = z.infer<typeof bulkTeamSchema>;
