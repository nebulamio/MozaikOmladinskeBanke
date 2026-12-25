import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { ErrorKey } from "@shared/constants/errorKeys.const";
import { QUIZ_QUESTION_TYPE, QUIZ_TYPE } from "@shared/constants/quiz.const";
import { quizSchema, type QuizFormValues, type QuizQuestionFormValues } from "@shared/validation/quiz.schema";

const KEY = ErrorKey.VALIDATION;
const answer = { id: null, text: "Da", score: "2", isVisible: true };
const question: QuizQuestionFormValues = {
  id: null,
  text: "Pitanje",
  type: QUIZ_QUESTION_TYPE.SINGLE,
  isScoring: true,
  isFirewall: false,
  isBigFive: false,
  answers: [answer],
};
const result = (minScore: string, maxScore: string) => ({ id: null, name: "R", minScore, maxScore, description: "", type: null });

function quizWith(changes: Partial<QuizFormValues> = {}, questions = [question]): QuizFormValues {
  return {
    title: "Kviz",
    type: QUIZ_TYPE.ORANGE,
    slug: "",
    isAnonymousAllowed: true,
    steps: [{ id: null, title: "Sekcija", questions }],
    results: [],
    ...changes,
  };
}

function issuesOf(input: QuizFormValues): Record<string, string> {
  const parsed = quizSchema.safeParse(input);
  return parsed.success ? {} : Object.fromEntries(parsed.error.issues.map(({ path, message }) => [path.join("."), message]));
}

describe("quizSchema", () => {
  it("nacrt smije biti bez adrese, a tekst iz forme postaje broj", () => {
    const quiz = quizSchema.parse(quizWith({ results: [result("0", "5")] }));
    assert.equal(quiz.slug, null);
    assert.equal(quiz.steps[0]?.questions[0]?.answers[0]?.score, 2);
    assert.deepEqual(quiz.results[0], { id: null, name: "R", minScore: 0, maxScore: 5, description: null, type: null });
    // Klijent serveru šalje već sređen kviz; ista shema ga mora primiti bez promjene.
    assert.deepEqual(quizSchema.parse(quiz), quiz);
  });

  it("odbija neispravnu adresu", () => {
    for (const slug of ["Kviz", "dvije--crtice", "-rub", "č"]) assert.equal(issuesOf(quizWith({ slug })).slug, KEY.SLUG_INVALID, slug);
  });

  it("traži bar jedno pitanje; sekcija smije biti prazna", () => {
    assert.equal(issuesOf(quizWith({}, [])).steps, KEY.QUIZ_QUESTION_REQUIRED);
    assert.equal(issuesOf(quizWith({ steps: [] })).steps, KEY.QUIZ_QUESTION_REQUIRED);
    const steps = [...quizWith().steps, { id: null, title: "Prazna", questions: [] }];
    assert.deepEqual(issuesOf(quizWith({ steps })), {});
  });

  it("izbor traži odgovor, a Big Five četiri i ne boduje se", () => {
    const path = "steps.0.questions.0.answers";
    assert.equal(issuesOf(quizWith({}, [{ ...question, answers: [] }]))[path], KEY.QUIZ_ANSWERS_REQUIRED);
    const bigFive = { ...question, isBigFive: true };
    assert.equal(issuesOf(quizWith({}, [{ ...bigFive, answers: [answer, answer, answer] }]))[path], KEY.QUIZ_BIG_FIVE_ANSWERS_REQUIRED);
    const saved = quizSchema.parse(quizWith({}, [{ ...bigFive, answers: [answer, answer, answer, answer] }])).steps[0]?.questions[0];
    assert.equal(saved?.isFirewall, true);
    assert.equal(saved?.isScoring, false);
  });

  it("slobodan tekst nema odgovore ni eliminaciju, ni kad ih je pitanje ranije imalo", () => {
    const text = { ...question, type: QUIZ_QUESTION_TYPE.TEXT, isFirewall: true, isBigFive: true, answers: [{ ...answer, text: "" }] };
    const saved = quizSchema.parse(quizWith({}, [text])).steps[0]?.questions[0];
    assert.deepEqual(saved?.answers, []);
    assert.equal(saved?.isFirewall, false);
    assert.equal(saved?.isBigFive, false);
  });

  it("bodovi odgovora su cijeli broj u granicama", () => {
    for (const score of ["", "-1", "1,5", "1001", "x"]) {
      const issues = issuesOf(quizWith({}, [{ ...question, answers: [{ ...answer, score }] }]));
      assert.equal(issues["steps.0.questions.0.answers.0.score"], KEY.QUIZ_SCORE_INVALID, score);
    }
  });

  it("rasponi rezultata se ne preklapaju, bez obzira na redoslijed", () => {
    assert.deepEqual(issuesOf(quizWith({ results: [result("6", "10"), result("0", "5")] })), {});
    assert.equal(issuesOf(quizWith({ results: [result("5", "10"), result("0", "5")] }))["results.0.minScore"], KEY.QUIZ_RESULT_RANGES_OVERLAP);
    assert.equal(issuesOf(quizWith({ results: [result("0", "10"), result("2", "3")] }))["results.1.minScore"], KEY.QUIZ_RESULT_RANGES_OVERLAP);
    assert.equal(issuesOf(quizWith({ results: [result("5", "4")] }))["results.0.maxScore"], KEY.QUIZ_RESULT_RANGE_INVALID);
  });

  it("kviz za izbor asistenata i asistentica nikad nije otvoren posjetiocima", () => {
    assert.equal(quizSchema.parse(quizWith({ type: QUIZ_TYPE.RECRUITMENT })).isAnonymousAllowed, false);
    assert.equal(quizSchema.parse(quizWith()).isAnonymousAllowed, true);
  });
});
