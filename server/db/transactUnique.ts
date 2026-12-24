import type { AppError } from "../errors/AppError";
import { db, type Transaction } from "./client";
import { isUniqueViolation } from "./dbError";

/** Naziv unique indeksa → greška koju vidi osoba. */
type UniqueErrors = Readonly<Record<string, () => AppError>>;

/**
 * Transakcija u kojoj kršenje unique indeksa postaje njegova greška.
 * O zauzetoj vrijednosti odlučuje indeks, pa pravilo važi i kad dva zahtjeva stignu istovremeno.
 */
export async function transactUnique<Result>(
  errors: UniqueErrors,
  change: (tx: Transaction) => Promise<Result>,
): Promise<Result> {
  try {
    return await db.transaction(change);
  } catch (error) {
    for (const [constraint, toError] of Object.entries(errors)) {
      if (isUniqueViolation(error, constraint)) throw toError();
    }
    throw error;
  }
}
