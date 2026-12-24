import { z } from "zod";
import { TEAM_ROLE, type TeamRole } from "@shared/constants/teamRole.const";
import { parseJson } from "../importFile";

const OLD_TEAM_ROLES = ["ob_asistent", "ob_koordinator", "ob_voditelj", "ob_savjetnik"] as const;

/** Stare uloge koje se prenose u tim banke; ostale izvoz samo broji. */
export const TEAM_ROLE_BY_OLD = {
  ob_asistent: TEAM_ROLE.ASSISTANT,
  ob_koordinator: TEAM_ROLE.COORDINATOR,
  ob_voditelj: TEAM_ROLE.LEADER,
  ob_savjetnik: TEAM_ROLE.ADVISOR,
} as const satisfies Record<(typeof OLD_TEAM_ROLES)[number], TeamRole>;

const id = z.number().int().positive();
const counts = z.record(z.string(), z.number().int());

/** Adresa koju pravi `export.sql`; na tu domenu pošta ne može stići. */
const testEmail = (oldId: number) => `osoba-${oldId}@example.com`;

const oldPersonSchema = z
  .object({ id, name: z.string().nullable(), email: z.string() })
  // Pravi email ne smije u lokalnu bazu, ni greškom u upitu.
  .refine((person) => person.email === testEmail(person.id), { error: "Email is not the test address" });
export type OldPerson = z.infer<typeof oldPersonSchema>;

const oldTeamMemberSchema = z.object({
  user_id: id,
  youth_bank_id: id,
  year: z.number().int(),
  role: z.enum(OLD_TEAM_ROLES),
});
export type OldTeamMember = z.infer<typeof oldTeamMemberSchema>;

/** Rezultat upita iz `export.sql`: sam objekat, ili red tabele s kolonom `ljudi` kako ga snime neki alati. */
export const oldPeopleExportSchema = z.preprocess(
  (value) => {
    const row: unknown = Array.isArray(value) ? value[0] : value;
    const cell = typeof row === "object" && row !== null && "ljudi" in row ? row.ljudi : row;
    return typeof cell === "string" ? parseJson(cell) : cell;
  },
  z.object({
    people: z.array(oldPersonSchema).min(1),
    team: z.array(oldTeamMemberSchema),
    people_counts: counts,
    role_counts: counts,
  }),
);
export type OldPeopleExport = z.infer<typeof oldPeopleExportSchema>;
