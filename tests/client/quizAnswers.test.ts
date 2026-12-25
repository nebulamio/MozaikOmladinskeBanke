import assert from "node:assert/strict";
import { test } from "node:test";
import type { PublicQuizQuestion } from "@shared/api/quizContract";
import { QUIZ_QUESTION_TYPE } from "@shared/constants/quiz.const";
import { answerLetter, isUnanswered, toSubmittedAnswers } from "../../client/src/modules/quizzes/page/answers";

const single: PublicQuizQuestion = { id: 1, text: "Izbor", type: QUIZ_QUESTION_TYPE.SINGLE, answers: [{ id: 10, text: "Da" }] };
const freeText: PublicQuizQuestion = { id: 2, text: "Tekst", type: QUIZ_QUESTION_TYPE.TEXT, answers: [] };

test("obavezan je samo izbor koji ima ponuđene odgovore", () => {
  assert.equal(isUnanswered(single, {}), true);
  assert.equal(isUnanswered(single, { 1: { answerId: 10, text: null } }), false);
  assert.equal(isUnanswered({ ...single, answers: [] }, {}), false);
  assert.equal(isUnanswered(freeText, {}), false);
});

test("u predaju ide svako pitanje, i ono bez odgovora", () => {
  assert.deepEqual(toSubmittedAnswers([{ id: 1, title: "Sekcija", questions: [single, freeText] }], { 1: { answerId: 10, text: null } }), [
    { questionId: 1, answerId: 10, text: null },
    { questionId: 2, answerId: null, text: null },
  ]);
});

test("odgovori se označavaju slovima i poslije Z", () => {
  assert.deepEqual([0, 25, 26, 51, 52].map(answerLetter), ["A", "Z", "AA", "AZ", "BA"]);
});
