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

/** Adresa kviza je ista kao u starom sistemu, da podijeljeni linkovi rade. */
export const QUIZZES_PATH = "/kviz";
export const QUIZ_PATH_PATTERN = `${QUIZZES_PATH}/:slug`;
export const quizPath = (slug: string) => `${QUIZZES_PATH}/${slug}`;
