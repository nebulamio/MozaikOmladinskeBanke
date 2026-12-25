import assert from "node:assert/strict";
import { test } from "node:test";
import type { PublicQuizQuestion } from "@shared/api/quizContract";
import { QUIZ_QUESTION_TYPE } from "@shared/constants/quiz.const";
import { answerLetter, getAnswer, getStepToReview, isUnanswered, toSubmittedAnswers } from "../../client/src/modules/quizzes/page/answers";

const single: PublicQuizQuestion = { id: 1, text: "Izbor", type: QUIZ_QUESTION_TYPE.SINGLE, answers: [{ id: 10, text: "Da" }] };
const freeText: PublicQuizQuestion = { id: 2, text: "Tekst", type: QUIZ_QUESTION_TYPE.TEXT, answers: [] };

test("obavezan je samo izbor koji ima ponuđene odgovore", () => {
  assert.equal(isUnanswered(single, {}), true);
  assert.equal(isUnanswered(single, { 1: { answerId: 10, text: null } }), false);
  assert.equal(isUnanswered({ ...single, answers: [] }, {}), false);
  assert.equal(isUnanswered(freeText, {}), false);
});

test("u predaju ide svako pitanje, i ono bez odgovora", () => {
  assert.deepEqual(toSubmittedAnswers([{ title: "Sekcija", questions: [single, freeText] }], { 1: { answerId: 10, text: null } }), [
    { questionId: 1, answerId: 10, text: null },
    { questionId: 2, answerId: null, text: null },
  ]);
});

test("poslije izmjene kviza ostaju samo odgovori koji i dalje postoje", () => {
  const answers = { 1: { answerId: 10, text: null }, 2: { answerId: null, text: "Moj tekst" } };
  const withoutChosen = { ...single, answers: [{ id: 11, text: "Ne" }] };
  assert.equal(getAnswer(withoutChosen, answers), undefined);
  assert.equal(isUnanswered(withoutChosen, answers), true);
  assert.deepEqual(getAnswer(freeText, answers), { answerId: null, text: "Moj tekst" });
  // Vrsta pitanja je promijenjena: stari izbor i stari tekst se ne šalju.
  assert.deepEqual(getAnswer({ ...single, type: QUIZ_QUESTION_TYPE.TEXT, answers: [] }, answers), { answerId: null, text: null });
  assert.equal(getAnswer({ ...freeText, type: QUIZ_QUESTION_TYPE.SINGLE, answers: [{ id: 20, text: "Da" }] }, answers), undefined);
});

test("osoba se vraća na prvu sekciju kojoj nedostaje odgovor, inače na zadnju", () => {
  const second = { ...single, id: 3, answers: [{ id: 30, text: "Da" }] };
  const steps = [
    { title: "Prazna", questions: [] },
    { title: "Prva", questions: [single] },
    { title: "Druga", questions: [second] },
  ];
  assert.equal(getStepToReview(steps, { 3: { answerId: 30, text: null } }), 0);
  assert.equal(getStepToReview(steps, { 1: { answerId: 10, text: null } }), 1);
  assert.equal(getStepToReview(steps, { 1: { answerId: 10, text: null }, 3: { answerId: 30, text: null } }), 1);
});

test("odgovori se označavaju slovima i poslije Z", () => {
  assert.deepEqual([0, 25, 26, 51, 52].map(answerLetter), ["A", "Z", "AA", "AZ", "BA"]);
});
