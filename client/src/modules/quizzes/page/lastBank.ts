import type { QuizBank } from "@shared/api/quizContract";

/** Isti ključ kao u starom sistemu. */
const STORAGE_KEY = "quiz-last-youth-bank-id";

/** Banka koju je osoba zadnju izabrala na ovom uređaju, ako se i dalje nudi. */
export function getLastBankId(banks: readonly QuizBank[]): number | undefined {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return banks.find(({ id }) => String(id) === saved)?.id;
  } catch {
    // Browser može zabraniti pohranu; izbor tada kreće prazan.
    return undefined;
  }
}

export function rememberBankId(bankId: string): void {
  try {
    localStorage.setItem(STORAGE_KEY, bankId);
  } catch {
    // Bez pohrane kviz i dalje radi.
  }
}
