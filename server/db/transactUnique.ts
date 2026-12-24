import type { AppError } from "../errors/AppError";
import { db, type Transaction } from "./client";
import { isUniqueViolation } from "./dbError";

/** Transakcija u kojoj kršenje unique indeksa `constraint` postaje greška `toError`. */
export async function transactUnique(
  constraint: string,
  toError: () => AppError,
  change: (tx: Transaction) => Promise<void>,
): Promise<void> {
  try {
    await db.transaction(change);
  } catch (error) {
    if (isUniqueViolation(error, constraint)) throw toError();
    throw error;
  }
}
