/** Kviz za izbor asistenata i asistentica traži prijavu i banku; druga dva tipa se razlikuju samo nazivom. */
export const QUIZ_TYPE = {
  RECRUITMENT: "recruitment",
  ORANGE: "orange",
  BLUE: "blue",
} as const;
export type QuizType = (typeof QUIZ_TYPE)[keyof typeof QUIZ_TYPE];

/** Javno se otvara samo objavljen kviz. */
export const QUIZ_STATUS = {
  DRAFT: "draft",
  PUBLISHED: "published",
  ARCHIVED: "archived",
} as const;
export type QuizStatus = (typeof QUIZ_STATUS)[keyof typeof QUIZ_STATUS];

/** U koji status kviz smije preći iz sadašnjeg. */
export const QUIZ_NEXT_STATUSES: Record<QuizStatus, readonly QuizStatus[]> = {
  [QUIZ_STATUS.DRAFT]: [QUIZ_STATUS.PUBLISHED],
  [QUIZ_STATUS.PUBLISHED]: [QUIZ_STATUS.ARCHIVED],
  [QUIZ_STATUS.ARCHIVED]: [QUIZ_STATUS.PUBLISHED, QUIZ_STATUS.DRAFT],
};

export const QUIZ_QUESTION_TYPE = {
  /** Jedan izabran odgovor. */
  SINGLE: "single",
  /** Slobodan tekst; nije obavezan i ne nosi bodove. */
  TEXT: "text",
} as const;
export type QuizQuestionType = (typeof QUIZ_QUESTION_TYPE)[keyof typeof QUIZ_QUESTION_TYPE];

/** Šta rezultat znači za osobu; rezultat ne mora imati tip. */
export const QUIZ_RESULT_TYPE = {
  YES: "yes",
  MAYBE: "maybe",
  NO: "no",
} as const;
export type QuizResultType = (typeof QUIZ_RESULT_TYPE)[keyof typeof QUIZ_RESULT_TYPE];

/** Ko je popunio kviz: osoba s računom ili posjetilac s emailom. */
export const QUIZ_RESPONDENT = {
  USER: "user",
  VISITOR: "visitor",
} as const;
export type QuizRespondent = (typeof QUIZ_RESPONDENT)[keyof typeof QUIZ_RESPONDENT];

/** Stari sistem ograničava od ovoga samo slobodan odgovor (5000); ostale dužine su nove. */
export const QUIZ_TITLE_MAX_LENGTH = 255;
export const QUIZ_STEP_TITLE_MAX_LENGTH = 255;
export const QUIZ_QUESTION_TEXT_MAX_LENGTH = 2000;
export const QUIZ_ANSWER_TEXT_MAX_LENGTH = 1000;
export const QUIZ_FREE_TEXT_MAX_LENGTH = 5000;
export const QUIZ_RESULT_NAME_MAX_LENGTH = 255;
export const QUIZ_RESULT_DESCRIPTION_MAX_LENGTH = 5000;

/** Bodovi jednog odgovora. */
export const QUIZ_ANSWER_SCORE_MIN = 0;
export const QUIZ_ANSWER_SCORE_MAX = 1000;

/** Redni broj odgovora koji u Big Five pitanju odmah eliminiše; zato takvo pitanje ima bar toliko odgovora. */
export const QUIZ_BIG_FIVE_ELIMINATING_POSITION = 4;
/** Toliko Firewall odgovora s 0 bodova eliminiše osobu. */
export const QUIZ_FIREWALL_ELIMINATION_COUNT = 2;

/** Adresa kviza je ista kao u starom sistemu, da podijeljeni linkovi rade. */
export const QUIZZES_PATH = "/kviz";
export const QUIZ_PATH_PATTERN = `${QUIZZES_PATH}/:slug`;
export const quizPath = (slug: string) => `${QUIZZES_PATH}/${slug}`;
