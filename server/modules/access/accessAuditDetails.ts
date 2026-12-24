import { z } from "zod";
import { ACCESS_AUDIT_TYPE, type AccessAuditType } from "@shared/constants/accessAudit.const";
import { TEAM_ROLE } from "@shared/constants/teamRole.const";
import { USER_FIELD } from "@shared/constants/user.const";

const ids = z.array(z.number());
// Akcija koje više nema u katalogu ostaje u starim zapisima, pa se ovdje prima kao tekst.
// Zapis smije nositi i više od onoga što historija čita (npr. vrste granta, banke koje je seed uklonio).
const grants = z.looseObject({ packageIds: ids, actions: z.array(z.string()) });
const team = z.object({ bankId: z.number(), year: z.number(), teamRole: z.enum(TEAM_ROLE) });

/**
 * Oblik `details` za vrste izmjena koje historija pristupa čita. Isti izvor koriste upis i čitanje,
 * pa preimenovano polje javlja tsc, a ne prazna historija.
 */
export const ACCESS_AUDIT_DETAILS = {
  [ACCESS_AUDIT_TYPE.USER_ACCESS_CHANGED]: z.object({ before: grants, after: grants }),
  [ACCESS_AUDIT_TYPE.USER_BANKS_CHANGED]: z.object({ year: z.number(), before: ids, after: ids }),
  [ACCESS_AUDIT_TYPE.BANK_TEAM_ADDED]: team,
  [ACCESS_AUDIT_TYPE.BANK_TEAM_REMOVED]: team,
  [ACCESS_AUDIT_TYPE.USER_UPDATED]: z.object({ fields: z.array(z.enum(USER_FIELD)) }),
} satisfies Partial<Record<AccessAuditType, z.ZodType>>;

type DescribedType = keyof typeof ACCESS_AUDIT_DETAILS;

/** Vrste bez opisa nose podatke koje niko ne čita nazad (npr. šta je uklonjeno pri brisanju računa). */
export type AccessAuditDetails<Type extends AccessAuditType> = Type extends DescribedType
  ? z.input<(typeof ACCESS_AUDIT_DETAILS)[Type]>
  : Record<string, unknown>;
