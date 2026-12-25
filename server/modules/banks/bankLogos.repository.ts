import { and, desc, eq, inArray, max, sql } from "drizzle-orm";
import { BANK_LOGO_KIND, type BankLogoKind } from "@shared/constants/bank.const";
import { LOGO_FIELDS } from "@shared/constants/bankYearFields.const";
import { bankYearLogos, bankYears } from "@shared/schema/index";
import type { BankYearDetails } from "@shared/validation/bankYear.schema";
import type { PageImage } from "@shared/validation/pageBlock.schema";
import type { DbExecutor, Transaction } from "../../db/client";
import { toPageImage } from "../images/pageImage";
import type { BankYearKey } from "./bankYears.repository";

const isLogoOf = ({ bankId, year }: BankYearKey) => and(eq(bankYearLogos.bankId, bankId), eq(bankYearLogos.year, year));

/** Logotipi godine, kao polja forme. */
export async function findLogos(executor: DbExecutor, key: BankYearKey) {
  const rows = await executor.select().from(bankYearLogos).where(isLogoOf(key));
  const logoOf = (kind: BankLogoKind) => {
    const row = rows.find((logo) => logo.kind === kind);
    return row ? toPageImage(row) : null;
  };
  return {
    logoBank: logoOf(BANK_LOGO_KIND.BANK),
    logoMunicipality: logoOf(BANK_LOGO_KIND.MUNICIPALITY),
  };
}

/** Uklonjen logo briše svoj red; isti logo ostaje netaknut. */
export async function saveLogos(
  tx: Transaction,
  key: BankYearKey,
  details: BankYearDetails,
  actorId: number | null,
): Promise<void> {
  const logos = Object.values(BANK_LOGO_KIND).map((kind) => ({ kind, image: details[LOGO_FIELDS[kind]] }));
  const removed = logos.flatMap(({ kind, image }) => (image ? [] : [kind]));
  const rows = logos.flatMap(({ kind, image }) =>
    image
      ? [{ ...key, kind, imageId: image.id, imageWidth: image.width, imageHeight: image.height, createdBy: actorId, updatedBy: actorId }]
      : [],
  );
  if (removed.length > 0) {
    await tx.delete(bankYearLogos).where(and(isLogoOf(key), inArray(bankYearLogos.kind, removed)));
  }
  if (rows.length === 0) return;
  await tx
    .insert(bankYearLogos)
    .values(rows)
    .onConflictDoUpdate({
      target: [bankYearLogos.bankId, bankYearLogos.year, bankYearLogos.kind],
      set: {
        imageId: sql`excluded.image_id`,
        imageWidth: sql`excluded.image_width`,
        imageHeight: sql`excluded.image_height`,
        updatedAt: sql`now()`,
        updatedBy: actorId,
      },
      setWhere: sql`${bankYearLogos.imageId} is distinct from excluded.image_id`,
    });
}

/**
 * Logo za javni prikaz svake banke, jednim upitom: iz njene najnovije godine, i kad je ona u budućnosti,
 * a logo općine ima prednost pred logom banke. Banka bez loga nije u rezultatu.
 */
export async function findPublicLogos(executor: DbExecutor, bankIds: readonly number[]): Promise<Map<number, PageImage>> {
  if (bankIds.length === 0) return new Map();
  const newestYear = executor
    .select({ year: max(bankYears.year) })
    .from(bankYears)
    .where(eq(bankYears.bankId, bankYearLogos.bankId));
  const rows = await executor
    .selectDistinctOn([bankYearLogos.bankId], {
      bankId: bankYearLogos.bankId,
      id: bankYearLogos.imageId,
      width: bankYearLogos.imageWidth,
      height: bankYearLogos.imageHeight,
    })
    .from(bankYearLogos)
    .where(and(inArray(bankYearLogos.bankId, [...bankIds]), eq(bankYearLogos.year, newestYear)))
    .orderBy(bankYearLogos.bankId, desc(eq(bankYearLogos.kind, BANK_LOGO_KIND.MUNICIPALITY)));
  return new Map(rows.map(({ bankId, ...logo }) => [bankId, logo]));
}
