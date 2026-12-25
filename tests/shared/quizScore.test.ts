import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { QUIZ_QUESTION_TYPE } from "@shared/constants/quiz.const";
import { findResult, getMaxTotalScore, getTotalScore, type ChosenAnswer } from "@shared/quiz/quizScore";

const chosen = (changes: Partial<ChosenAnswer>): ChosenAnswer => ({
  position: 1,
  score: 0,
  isFirewall: false,
  isBigFive: false,
  ...changes,
});
const firewall = (score: number) => chosen({ isFirewall: true, score });
const bigFive = (position: number, score = 0) => chosen({ isFirewall: true, isBigFive: true, position, score });

describe("getTotalScore", () => {
  it("sabira bodove svih izabranih odgovora", () => {
    assert.equal(getTotalScore([chosen({ score: 3 }), chosen({ score: 0 }), firewall(4)]), 7);
    assert.equal(getTotalScore([]), 0);
  });

  it("jedan Firewall odgovor s 0 bodova ne eliminiše, dva eliminišu", () => {
    assert.equal(getTotalScore([firewall(0), chosen({ score: 5 })]), 5);
    assert.equal(getTotalScore([firewall(0), firewall(0), chosen({ score: 5 })]), 0);
  });

  it("odgovor s 0 bodova na obično pitanje ne eliminiše", () => {
    assert.equal(getTotalScore([chosen({}), chosen({}), chosen({ score: 5 })]), 5);
  });

  it("četvrti odgovor u Big Five pitanju eliminiše odmah, bez obzira na bodove", () => {
    assert.equal(getTotalScore([bigFive(4, 2), chosen({ score: 5 })]), 0);
    assert.equal(getTotalScore([bigFive(3, 2), bigFive(5, 1), chosen({ score: 5 })]), 8);
    assert.equal(getTotalScore([chosen({ position: 4, score: 5 })]), 5);
  });

  it("Big Five s 0 bodova se broji i kao Firewall", () => {
    assert.equal(getTotalScore([bigFive(1), firewall(0), chosen({ score: 5 })]), 0);
  });
});

describe("findResult", () => {
  const results = [
    { name: "ne", minScore: 0, maxScore: 4 },
    { name: "da", minScore: 6, maxScore: 10 },
  ];
  it("granice su uključene, a između raspona nema rezultata", () => {
    assert.deepEqual(
      [0, 4, 5, 6, 10, 11].map((score) => findResult(results, score)?.name),
      ["ne", "ne", undefined, "da", "da", undefined],
    );
  });
});

describe("getMaxTotalScore", () => {
  it("uzima najbolji vidljiv odgovor svakog pitanja s izborom", () => {
    const answers = [
      { score: 3, isVisible: true },
      { score: 9, isVisible: false },
      { score: 1, isVisible: true },
    ];
    assert.equal(
      getMaxTotalScore([
        { type: QUIZ_QUESTION_TYPE.SINGLE, answers },
        { type: QUIZ_QUESTION_TYPE.SINGLE, answers: [] },
        { type: QUIZ_QUESTION_TYPE.TEXT, answers },
      ]),
      3,
    );
  });
});
