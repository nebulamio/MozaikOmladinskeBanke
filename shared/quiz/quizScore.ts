import {
  QUIZ_BIG_FIVE_ELIMINATING_POSITION,
  QUIZ_FIREWALL_ELIMINATION_COUNT,
  QUIZ_QUESTION_TYPE,
  type QuizQuestionType,
} from "../constants/quiz.const";

export interface ChosenAnswer {
  /** Redni broj odgovora u pitanju, od 1. */
  position: number;
  score: number;
  isFirewall: boolean;
  isBigFive: boolean;
}

const sum = (numbers: readonly number[]) => numbers.reduce((total, number) => total + number, 0);

/** Četvrti odgovor u Big Five pitanju eliminiše odmah, a odgovori s 0 bodova na Firewall pitanja tek kad ih je dovoljno. */
function isEliminated(chosen: readonly ChosenAnswer[]): boolean {
  const zeroScored = chosen.filter(({ isFirewall, score }) => isFirewall && score === 0);
  return (
    zeroScored.length >= QUIZ_FIREWALL_ELIMINATION_COUNT ||
    chosen.some(({ isBigFive, position }) => isBigFive && position === QUIZ_BIG_FIVE_ELIMINATING_POSITION)
  );
}

/** Zbir bodova svih izabranih odgovora, bez obzira na oznaku „Bodovanje“; eliminisana osoba ima 0. */
export function getTotalScore(chosen: readonly ChosenAnswer[]): number {
  return isEliminated(chosen) ? 0 : sum(chosen.map(({ score }) => score));
}

interface ScoreRange {
  minScore: number;
  maxScore: number;
}

/** Rezultat u čiji raspon zbir pada; `undefined` ako ga nema. */
export function findResult<TResult extends ScoreRange>(results: readonly TResult[], totalScore: number): TResult | undefined {
  return results.find(({ minScore, maxScore }) => minScore <= totalScore && totalScore <= maxScore);
}

interface ScoredQuestion {
  type: QuizQuestionType;
  answers: readonly { score: number; isVisible: boolean }[];
}

/** Najveći zbir koji osoba može dobiti: najbolji ponuđen odgovor na svako pitanje. */
export function getMaxTotalScore(questions: readonly ScoredQuestion[]): number {
  return sum(
    questions
      .filter(({ type }) => type === QUIZ_QUESTION_TYPE.SINGLE)
      .map(({ answers }) => Math.max(0, ...answers.filter(({ isVisible }) => isVisible).map(({ score }) => score))),
  );
}
