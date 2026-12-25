import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { ErrorKey } from "@shared/constants/errorKeys.const";
import { QUIZ_QUESTION_TYPE } from "@shared/constants/quiz.const";
import { matchAnswers } from "../../server/modules/quizzes/matchAnswers";
import type { StoredQuestion } from "../../server/modules/quizzes/quizContent.repository";

const answer = (id: number, questionId: number, isVisible = true) => ({ id, questionId, position: id, text: `O${id}`, score: id, isVisible });
const question = (id: number, changes: Partial<StoredQuestion> = {}): StoredQuestion => ({
  id,
  stepId: 1,
  position: id,
  text: `P${id}`,
  type: QUIZ_QUESTION_TYPE.SINGLE,
  isScoring: true,
  isFirewall: false,
  isBigFive: false,
  answers: [answer(id * 10, id), answer(id * 10 + 1, id, false)],
  ...changes,
});
const choice = question(1);
const other = question(2);
const text = question(3, { type: QUIZ_QUESTION_TYPE.TEXT });
const hidden = question(4, { answers: [answer(40, 4, false)] });

const pick = (questionId: number, answerId: number | null) => ({ questionId, answerId, text: null });
const write = (questionId: number, value: string | null) => ({ questionId, answerId: null, text: value });

describe("matchAnswers", () => {
  it("vezuje izbor i tekst za pitanja, redom kviza", () => {
    const matched = matchAnswers([choice, text, hidden], [write(3, "Tekst"), pick(1, 10), pick(4, null)]);
    assert.deepEqual(
      matched.map(({ question: { id }, chosen, freeText }) => [id, chosen?.id ?? null, freeText]),
      [
        [1, 10, null],
        [3, null, "Tekst"],
        [4, null, null],
      ],
    );
  });

  it("slobodan tekst i pitanje bez vidljivih odgovora nisu obavezni", () => {
    assert.equal(matchAnswers([text, hidden], []).length, 2);
  });

  it("odbija izostavljen, tuđ, sakriven, dvostruk i nepoznat odgovor", () => {
    const rejected = [
      [],
      [pick(1, null)],
      [pick(1, 20)],
      [pick(1, 11)],
      [pick(1, 10), pick(1, 10)],
      [pick(1, 10), pick(99, 1)],
      [{ questionId: 1, answerId: 10, text: "i tekst" }],
    ];
    for (const answers of rejected) {
      assert.throws(() => matchAnswers([choice], answers), { errorKey: ErrorKey.QUIZ.ANSWERS_INVALID }, JSON.stringify(answers));
    }
    assert.throws(() => matchAnswers([text], [pick(3, 30)]), { errorKey: ErrorKey.QUIZ.ANSWERS_INVALID });
    assert.throws(() => matchAnswers([hidden], [pick(4, 40)]), { errorKey: ErrorKey.QUIZ.ANSWERS_INVALID });
    assert.throws(() => matchAnswers([choice, other], [pick(1, 10)]), { errorKey: ErrorKey.QUIZ.ANSWERS_INVALID });
  });
});
