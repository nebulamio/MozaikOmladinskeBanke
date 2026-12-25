import { LOCALES, type Locale } from "@shared/constants/locale.const";
import { QUIZ_RESULT_TYPE, type QuizResultType } from "@shared/constants/quiz.const";

interface QuizExportTexts {
  resultsSheet: string;
  statsSheet: string;
  column: Record<
    "id" | "person" | "email" | "bank" | "quiz" | "attempt" | "score" | "resultType" | "resultName" | "date",
    string
  >;
  statsColumn: Record<"number" | "step" | "question" | "answered" | "answer" | "count" | "share", string>;
  submissionCount: string;
  freeText: string;
  visitor: string;
  resultType: Record<QuizResultType, string>;
  pdf: Record<
    "kind" | "person" | "email" | "personId" | "bank" | "date" | "attempt" | "result" | "score" | "id" | "answers" | "points",
    string
  >;
}

/** Tekstovi u Excelu i PDF-u popunjenih kvizova; fajlove pravi server, pa ne mogu iz kataloga klijenta. */
export const QUIZ_EXPORT_TEXTS: Record<Locale, QuizExportTexts> = {
  [LOCALES.BS]: {
    resultsSheet: "Rezultati",
    statsSheet: "Analitika",
    column: {
      id: "ID",
      person: "Osoba",
      email: "Email",
      bank: "Omladinska banka",
      quiz: "Kviz",
      attempt: "Pokušaj",
      score: "Bodovi",
      resultType: "Rezultat",
      resultName: "Naziv rezultata",
      date: "Datum",
    },
    statsColumn: {
      number: "Pitanje #",
      step: "Sekcija",
      question: "Pitanje",
      answered: "Odgovorilo",
      answer: "Odgovor",
      count: "Broj",
      share: "Postotak",
    },
    submissionCount: "Ukupno popunjenih kvizova",
    freeText: "(slobodan tekst)",
    visitor: "Bez prijave",
    resultType: { [QUIZ_RESULT_TYPE.YES]: "Da", [QUIZ_RESULT_TYPE.MAYBE]: "Možda", [QUIZ_RESULT_TYPE.NO]: "Ne" },
    pdf: {
      kind: "Odgovor na kviz",
      person: "Osoba",
      email: "Email",
      personId: "ID osobe",
      bank: "Banka",
      date: "Završeno",
      attempt: "Pokušaj",
      result: "Rezultat",
      score: "Ukupno bodova",
      id: "ID popunjenog kviza",
      answers: "Odgovori",
      points: "Bodovi",
    },
  },
  [LOCALES.EN]: {
    resultsSheet: "Results",
    statsSheet: "Analytics",
    column: {
      id: "ID",
      person: "Person",
      email: "Email",
      bank: "Youth bank",
      quiz: "Quiz",
      attempt: "Attempt",
      score: "Score",
      resultType: "Result",
      resultName: "Result name",
      date: "Date",
    },
    statsColumn: {
      number: "Question #",
      step: "Section",
      question: "Question",
      answered: "Answered",
      answer: "Answer",
      count: "Count",
      share: "Share",
    },
    submissionCount: "Total completed quizzes",
    freeText: "(free text)",
    visitor: "Not signed in",
    resultType: { [QUIZ_RESULT_TYPE.YES]: "Yes", [QUIZ_RESULT_TYPE.MAYBE]: "Maybe", [QUIZ_RESULT_TYPE.NO]: "No" },
    pdf: {
      kind: "Quiz response",
      person: "Person",
      email: "Email",
      personId: "Person ID",
      bank: "Bank",
      date: "Completed",
      attempt: "Attempt",
      result: "Result",
      score: "Total score",
      id: "Completed quiz ID",
      answers: "Answers",
      points: "Score",
    },
  },
};
