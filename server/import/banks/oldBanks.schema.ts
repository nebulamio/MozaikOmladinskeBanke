import { z } from "zod";
import { parseJson } from "../importFile";

const text = z.string().nullable();
const amount = z.number().nullable();
const count = z.number().int().nullable();
const time = z.iso
  .datetime()
  .transform((value) => new Date(value))
  .nullable();

/** Podaci koji u staroj bazi postoje i na banci i na godini. */
const sharedColumns = {
  package: text,
  description: text,
  protocol_oog: text,
  date_oog: text,
  protocol_fm: text,
  date_fm: text,
};

const oldBankSchema = z.object({
  id: z.number().int(),
  name: z.string(),
  slug: text,
  prefix: text,
  ob_id: text,
  status: text,
  foundation_year: count,
  address: text,
  ...sharedColumns,
  created_at: time,
  updated_at: time,
});
export type OldBank = z.infer<typeof oldBankSchema>;

const oldBankYearSchema = z.object({
  id: z.number().int(),
  youth_bank_id: z.number().int(),
  year: z.number().int(),
  ...sharedColumns,
  mayor_name: text,
  mayor_phone: text,
  mayor_email: text,
  /** Uprkos nazivu, ovdje stoji ime predstavnika ili predstavnice općine. */
  rep_position: text,
  grants_projects_count: count,
  min_grant_amount: amount,
  max_grant_amount: amount,
  grants_micro_basic_count: count,
  min_grant_amount_micro: amount,
  max_grant_amount_micro: amount,
  budget_program_oog: amount,
  budget_projects_oog: amount,
  budget_micro_oog_total: amount,
  budget_program_fm: amount,
  budget_projects_fm: amount,
  budget_micro_fm_total: amount,
  budget_program_total: amount,
  budget_projects_total: amount,
  budget_micro_total: amount,
  budget_total_oog: amount,
  budget_total_mozaik: amount,
  budget_total_bank: amount,
  created_at: time,
  updated_at: time,
});
export type OldBankYear = z.infer<typeof oldBankYearSchema>;

/** Rezultat upita iz `export.sql`: sam objekat, ili red tabele s kolonom `banke` kako ga snime neki alati. */
export const oldBanksExportSchema = z.preprocess(
  (value) => {
    const row: unknown = Array.isArray(value) ? value[0] : value;
    const cell = typeof row === "object" && row !== null && "banke" in row ? row.banke : row;
    return typeof cell === "string" ? parseJson(cell) : cell;
  },
  z.object({ banks: z.array(oldBankSchema).min(1), years: z.array(oldBankYearSchema) }),
);
export type OldBanksExport = z.infer<typeof oldBanksExportSchema>;
