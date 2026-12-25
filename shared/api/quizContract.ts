import type { QuizQuestionType, QuizResultType, QuizStatus, QuizType } from "../constants/quiz.const";

/** Red liste u administraciji. */
export interface QuizListItem {
  id: number;
  title: string;
  type: QuizType;
  isAnonymousAllowed: boolean;
  status: QuizStatus;
  stepCount: number;
  questionCount: number;
}

export interface QuizBank {
  id: number;
  place: string;
}

/** Stavka iz popunjenog kviza se ne može obrisati; tekst i bodovi se mogu mijenjati. */
interface QuizItem {
  id: number;
  isInSubmissions: boolean;
}

export interface QuizAnswerDetails extends QuizItem {
  text: string;
  score: number;
  isVisible: boolean;
}

export interface QuizQuestionDetails extends QuizItem {
  text: string;
  type: QuizQuestionType;
  isScoring: boolean;
  isFirewall: boolean;
  isBigFive: boolean;
  answers: QuizAnswerDetails[];
}

export interface QuizStepDetails {
  id: number;
  title: string;
  questions: QuizQuestionDetails[];
}

export interface QuizResultDetails extends QuizItem {
  name: string;
  minScore: number;
  maxScore: number;
  description: string | null;
  type: QuizResultType | null;
}

/** Cijeli kviz, za pregled i formu. */
export interface QuizDetails {
  id: number;
  /** Zadnja verzija; forma je vraća pri čuvanju. */
  version: number;
  title: string;
  type: QuizType;
  slug: string | null;
  isAnonymousAllowed: boolean;
  status: QuizStatus;
  /** Po abecedi. */
  banks: QuizBank[];
  steps: QuizStepDetails[];
  /** Od najmanjeg zbira. */
  results: QuizResultDetails[];
}

export interface CreatedQuiz {
  id: number;
}

/** Objavljen kviz, za izbor u bloku na stranici. */
export interface QuizOption {
  slug: string;
  title: string;
}

/** Kviz za izbor na ekranu rezultata; prvi je onaj s kojim se ekran otvara. */
export interface QuizSubmissionQuiz {
  id: number;
  title: string;
  /** Banke koje su birane u predajama; prazno i kad je kviz ranije nudio banke, a niko ih nije birao. */
  banks: QuizBank[];
}

/** Osoba s računom; `null` u predaji znači posjetioca. */
interface QuizRespondentUser {
  id: number;
  firstName: string;
  lastName: string;
}

interface SubmissionResult {
  name: string;
  type: QuizResultType | null;
}

export interface QuizSubmissionListItem {
  id: number;
  user: QuizRespondentUser | null;
  /** Email računa ili onaj koji je posjetilac upisao. */
  email: string;
  bankPlace: string | null;
  attemptNumber: number;
  totalScore: number;
  /** `null`: zbir nije ni u jednom rasponu. */
  result: SubmissionResult | null;
  /** ISO vrijeme. */
  createdAt: string;
}

export interface QuizSubmissionAnswer {
  questionId: number;
  /** Tekst iz trenutka predaje. */
  questionText: string;
  /** Izabran odgovor ili slobodan tekst; `null` bez odgovora. */
  answerText: string | null;
  /** Bodovi iz trenutka predaje, samo za pitanje koje se boduje. */
  score: number | null;
  isFirewall: boolean;
}

export interface QuizSubmissionDetails extends QuizSubmissionListItem {
  quizTitle: string;
  /** Redom kojim su pitanja u kvizu. */
  answers: QuizSubmissionAnswer[];
}

export interface QuizAnswerStats {
  id: number;
  text: string;
  count: number;
}

export interface QuizQuestionStats {
  id: number;
  stepTitle: string;
  text: string;
  type: QuizQuestionType;
  /** Koliko je osoba odgovorilo; postoci odgovora se računaju od ovog broja. */
  answeredCount: number;
  /** Prazno za slobodan tekst. */
  answers: QuizAnswerStats[];
}

/** Analitika po pitanju, za predaje koje prolaze filtere. */
export interface QuizStats {
  submissionCount: number;
  questions: QuizQuestionStats[];
}

/** Šta osoba vidi na kraju. Zbir, raspon i tip rezultata se javno ne šalju. */
export interface QuizOutcome {
  /** `null`: zbir nije ni u jednom rasponu, pa osoba vidi samo zahvalu. */
  resultName: string | null;
  resultDescription: string | null;
}

export interface PublicQuizQuestion {
  id: number;
  text: string;
  type: QuizQuestionType;
  /** Samo vidljivi odgovori, bez bodova. */
  answers: { id: number; text: string }[];
}

export interface PublicQuiz {
  /** Osoba je vraća uz odgovore, da server prepozna kviz izmijenjen tokom popunjavanja. */
  version: number;
  title: string;
  isSignInRequired: boolean;
  /** Banke od kojih osoba bira jednu; `null` kad kviz ne traži banku. */
  banks: QuizBank[] | null;
  steps: { title: string; questions: PublicQuizQuestion[] }[];
  /** Zadnja predaja prijavljene osobe. */
  lastSubmission: (QuizOutcome & { createdAt: string }) | null;
}

export interface QuizEmailCheck {
  hasAccount: boolean;
  hasSubmission: boolean;
}
