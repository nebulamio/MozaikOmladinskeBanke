import { sql } from "drizzle-orm";
import { boolean, check, foreignKey, index, integer, pgTable, primaryKey, text, unique, uniqueIndex, varchar } from "drizzle-orm/pg-core";
import {
  QUIZ_ANSWER_SCORE_MAX,
  QUIZ_ANSWER_SCORE_MIN,
  QUIZ_ANSWER_TEXT_MAX_LENGTH,
  QUIZ_FREE_TEXT_MAX_LENGTH,
  QUIZ_QUESTION_TEXT_MAX_LENGTH,
  QUIZ_QUESTION_TYPE,
  QUIZ_RESULT_DESCRIPTION_MAX_LENGTH,
  QUIZ_RESULT_NAME_MAX_LENGTH,
  QUIZ_RESULT_TYPE,
  QUIZ_STATUS,
  QUIZ_STEP_TITLE_MAX_LENGTH,
  QUIZ_TITLE_MAX_LENGTH,
  QUIZ_TYPE,
  type QuizQuestionType,
  type QuizResultType,
  type QuizStatus,
  type QuizType,
} from "../constants/quiz.const";
import { SLUG_MAX_LENGTH, SLUG_PATTERN } from "../constants/slug.const";
import { EMAIL_MAX_LENGTH } from "../constants/user.const";
import { actorColumn, auditColumns, deletedByRequiresDeletedAt, isNotDeleted, softDeleteColumns } from "./audit";
import { banks } from "./banks.table";
import { isBetween, isLowercase, isNotBlank, isOneOf, matchesPattern, textLiteral } from "./sqlConstraint";
import { createdAt } from "./timestamps";
import { users } from "./users.table";

/** Server po ovom imenu prepoznaje zauzetu adresu kviza. */
export const QUIZZES_SLUG_UNIQUE = "quizzes_slug_unique";
/** Server po ovim imenima prepoznaje dvije istovremene predaje iste osobe i pokušava ponovo sa sljedećim brojem. */
export const QUIZ_SUBMISSIONS_USER_ATTEMPT_UNIQUE = "quiz_submissions_quiz_user_attempt_unique";
export const QUIZ_SUBMISSIONS_EMAIL_ATTEMPT_UNIQUE = "quiz_submissions_quiz_email_attempt_unique";

/**
 * Kviz se čuva kao cjelina: sekcije, pitanja, odgovori i rezultati se mijenjaju samo uz povećanje `version`,
 * pa trag izmjene i provjera istovremene izmjene stoje ovdje. Kvizova je malo, pa lista nema svoj indeks.
 */
export const quizzes = pgTable(
  "quizzes",
  {
    id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
    title: varchar("title", { length: QUIZ_TITLE_MAX_LENGTH }).notNull(),
    type: text("type").$type<QuizType>().notNull(),
    /** Dio javne adrese: `/kviz/<slug>`. Nacrt ga ne mora imati. */
    slug: varchar("slug", { length: SLUG_MAX_LENGTH }),
    /** Kviz može popuniti i posjetilac, uz email. */
    isAnonymousAllowed: boolean("is_anonymous_allowed").notNull().default(false),
    status: text("status").$type<QuizStatus>().notNull().default(QUIZ_STATUS.DRAFT),
    /** Raste sa svakim čuvanjem; po njoj server odbija izmjenu nastalu na starim podacima. */
    version: integer("version").notNull().default(1),
    ...auditColumns(),
    ...softDeleteColumns(),
  },
  (table) => [
    // Adresa obrisanog kviza je opet slobodna.
    uniqueIndex(QUIZZES_SLUG_UNIQUE).on(table.slug).where(isNotDeleted(table.deletedAt)),
    check("quizzes_title_not_blank_check", isNotBlank(table.title)),
    check("quizzes_slug_check", matchesPattern(table.slug, SLUG_PATTERN)),
    check("quizzes_type_check", isOneOf(table.type, Object.values(QUIZ_TYPE))),
    check("quizzes_status_check", isOneOf(table.status, Object.values(QUIZ_STATUS))),
    // Bez adrese se objavljen kviz ne može otvoriti.
    check(
      "quizzes_published_slug_check",
      sql`${table.status} <> ${textLiteral(QUIZ_STATUS.PUBLISHED)} OR ${table.slug} IS NOT NULL`,
    ),
    // Prijava za asistenta ili asistenticu se veže za račun.
    check(
      "quizzes_recruitment_sign_in_check",
      sql`${table.type} <> ${textLiteral(QUIZ_TYPE.RECRUITMENT)} OR NOT ${table.isAnonymousAllowed}`,
    ),
    check("quizzes_version_check", sql`${table.version} >= 1`),
    check("quizzes_deleted_by_check", deletedByRequiresDeletedAt(table)),
  ],
);

/** Banke koje se nude u kvizu za izbor asistenata i asistentica. Red se briše kad se banka skine s kviza. */
export const quizBanks = pgTable(
  "quiz_banks",
  {
    quizId: integer("quiz_id")
      .notNull()
      .references(() => quizzes.id, { onDelete: "cascade" }),
    bankId: integer("bank_id")
      .notNull()
      .references(() => banks.id, { onDelete: "restrict" }),
    createdAt: createdAt(),
    createdBy: actorColumn("created_by"),
  },
  (table) => [primaryKey({ columns: [table.quizId, table.bankId] })],
);

/**
 * Sekcije kviza. Redoslijed (`position`, od 1) nije jedinstven u bazi: redovi zamjenjuju mjesta u istoj
 * transakciji, a server ga upisuje iz redoslijeda u formi. Isto važi za pitanja i odgovore.
 */
export const quizSteps = pgTable(
  "quiz_steps",
  {
    id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
    quizId: integer("quiz_id")
      .notNull()
      .references(() => quizzes.id, { onDelete: "cascade" }),
    position: integer("position").notNull(),
    title: varchar("title", { length: QUIZ_STEP_TITLE_MAX_LENGTH }).notNull(),
  },
  (table) => [
    index("quiz_steps_quiz_position_idx").on(table.quizId, table.position),
    check("quiz_steps_position_check", sql`${table.position} >= 1`),
    check("quiz_steps_title_not_blank_check", isNotBlank(table.title)),
  ],
);

export const quizQuestions = pgTable(
  "quiz_questions",
  {
    id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
    stepId: integer("step_id")
      .notNull()
      .references(() => quizSteps.id, { onDelete: "cascade" }),
    position: integer("position").notNull(),
    text: varchar("text", { length: QUIZ_QUESTION_TEXT_MAX_LENGTH }).notNull(),
    type: text("type").$type<QuizQuestionType>().notNull(),
    /** Uz odgovor se prikazuju bodovi; na ukupan zbir ne utiče. */
    isScoring: boolean("is_scoring").notNull().default(true),
    /** Odgovor s 0 bodova je eliminacijski; dva takva u kvizu eliminišu osobu. */
    isFirewall: boolean("is_firewall").notNull().default(false),
    /** Eliminacijski je četvrti odgovor, i to odmah. */
    isBigFive: boolean("is_big_five").notNull().default(false),
  },
  (table) => [
    index("quiz_questions_step_position_idx").on(table.stepId, table.position),
    check("quiz_questions_position_check", sql`${table.position} >= 1`),
    check("quiz_questions_text_not_blank_check", isNotBlank(table.text)),
    check("quiz_questions_type_check", isOneOf(table.type, Object.values(QUIZ_QUESTION_TYPE))),
    // Slobodan tekst nema odgovore koji bi mogli eliminisati.
    check(
      "quiz_questions_firewall_type_check",
      sql`NOT ${table.isFirewall} OR ${table.type} = ${textLiteral(QUIZ_QUESTION_TYPE.SINGLE)}`,
    ),
    check("quiz_questions_big_five_check", sql`NOT ${table.isBigFive} OR (${table.isFirewall} AND NOT ${table.isScoring})`),
  ],
);

export const quizAnswers = pgTable(
  "quiz_answers",
  {
    id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
    questionId: integer("question_id")
      .notNull()
      .references(() => quizQuestions.id, { onDelete: "cascade" }),
    position: integer("position").notNull(),
    text: varchar("text", { length: QUIZ_ANSWER_TEXT_MAX_LENGTH }).notNull(),
    score: integer("score").notNull(),
    /** Sakriven odgovor se ne nudi, a ostaje u kvizu i u ranijim predajama. */
    isVisible: boolean("is_visible").notNull().default(true),
  },
  (table) => [
    // Na ovaj par se poziva predaja, da izabrani odgovor uvijek pripada pitanju; služi i za čitanje odgovora pitanja.
    unique("quiz_answers_question_id_id_unique").on(table.questionId, table.id),
    check("quiz_answers_position_check", sql`${table.position} >= 1`),
    check("quiz_answers_text_not_blank_check", isNotBlank(table.text)),
    check("quiz_answers_score_check", isBetween(table.score, QUIZ_ANSWER_SCORE_MIN, QUIZ_ANSWER_SCORE_MAX)),
  ],
);

/** Rezultat koji osoba dobija po ukupnom zbiru (granice uključene). Rasponi se ne preklapaju; to provjerava server. */
export const quizResults = pgTable(
  "quiz_results",
  {
    id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
    quizId: integer("quiz_id")
      .notNull()
      .references(() => quizzes.id, { onDelete: "cascade" }),
    name: varchar("name", { length: QUIZ_RESULT_NAME_MAX_LENGTH }).notNull(),
    minScore: integer("min_score").notNull(),
    maxScore: integer("max_score").notNull(),
    description: varchar("description", { length: QUIZ_RESULT_DESCRIPTION_MAX_LENGTH }),
    type: text("type").$type<QuizResultType>(),
  },
  (table) => [
    index("quiz_results_quiz_min_score_idx").on(table.quizId, table.minScore),
    check("quiz_results_name_not_blank_check", isNotBlank(table.name)),
    check("quiz_results_description_not_blank_check", isNotBlank(table.description)),
    check("quiz_results_type_check", isOneOf(table.type, Object.values(QUIZ_RESULT_TYPE))),
    check("quiz_results_range_check", sql`${table.minScore} <= ${table.maxScore}`),
  ],
);

/**
 * Popunjen kviz prijavljene osobe (`user_id`) ili posjetioca (`email`). Upisuje se jednom, na kraju kviza,
 * i više se ne mijenja; svako novo popunjavanje je novi red sa sljedećim brojem pokušaja.
 */
export const quizSubmissions = pgTable(
  "quiz_submissions",
  {
    id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
    quizId: integer("quiz_id")
      .notNull()
      .references(() => quizzes.id, { onDelete: "restrict" }),
    userId: integer("user_id").references(() => users.id, { onDelete: "restrict" }),
    email: varchar("email", { length: EMAIL_MAX_LENGTH }),
    attemptNumber: integer("attempt_number").notNull(),
    /** Banka u koju se osoba prijavljuje; ima je samo kviz za izbor asistenata i asistentica. */
    bankId: integer("bank_id").references(() => banks.id, { onDelete: "restrict" }),
    /** Zbir u trenutku predaje; eliminisana osoba ima 0. */
    totalScore: integer("total_score").notNull(),
    /** Prazno: zbir nije ni u jednom rasponu. */
    resultId: integer("result_id").references(() => quizResults.id, { onDelete: "restrict" }),
    createdAt: createdAt(),
  },
  (table) => [
    unique(QUIZ_SUBMISSIONS_USER_ATTEMPT_UNIQUE).on(table.quizId, table.userId, table.attemptNumber),
    unique(QUIZ_SUBMISSIONS_EMAIL_ATTEMPT_UNIQUE).on(table.quizId, table.email, table.attemptNumber),
    // Lista predaja jednog kviza: najnovije prvo i filter po datumu.
    index("quiz_submissions_quiz_created_at_id_idx").on(table.quizId, table.createdAt, table.id),
    // Rezultat koji je neko dobio se ne može obrisati.
    index("quiz_submissions_result_id_idx").on(table.resultId),
    check("quiz_submissions_person_check", sql`num_nonnulls(${table.userId}, ${table.email}) = 1`),
    check("quiz_submissions_email_lowercase_check", isLowercase(table.email)),
    check("quiz_submissions_bank_requires_user_check", sql`${table.bankId} IS NULL OR ${table.userId} IS NOT NULL`),
    check("quiz_submissions_attempt_number_check", sql`${table.attemptNumber} >= 1`),
    check("quiz_submissions_total_score_check", sql`${table.totalScore} >= 0`),
  ],
);

/**
 * Odgovor na jedno pitanje. Tekst pitanja, tekst odgovora i bodovi su prepisani u trenutku predaje, da izmjena
 * kviza ne promijeni ono što je osoba vidjela i dobila. Pitanje bez odgovora ima red bez izbora i bez teksta.
 */
export const quizSubmissionAnswers = pgTable(
  "quiz_submission_answers",
  {
    submissionId: integer("submission_id")
      .notNull()
      .references(() => quizSubmissions.id, { onDelete: "cascade" }),
    questionId: integer("question_id")
      .notNull()
      .references(() => quizQuestions.id, { onDelete: "restrict" }),
    questionText: varchar("question_text", { length: QUIZ_QUESTION_TEXT_MAX_LENGTH }).notNull(),
    answerId: integer("answer_id"),
    answerText: varchar("answer_text", { length: QUIZ_ANSWER_TEXT_MAX_LENGTH }),
    answerScore: integer("answer_score"),
    /** Odgovor na pitanje sa slobodnim tekstom. */
    freeText: varchar("free_text", { length: QUIZ_FREE_TEXT_MAX_LENGTH }),
  },
  (table) => [
    primaryKey({ columns: [table.submissionId, table.questionId] }),
    foreignKey({
      name: "quiz_submission_answers_question_answer_fk",
      columns: [table.questionId, table.answerId],
      foreignColumns: [quizAnswers.questionId, quizAnswers.id],
    }).onDelete("restrict"),
    // Analitika po pitanju i zabrana brisanja pitanja i odgovora koji su u predajama.
    index("quiz_submission_answers_question_answer_idx").on(table.questionId, table.answerId),
    check("quiz_submission_answers_question_text_not_blank_check", isNotBlank(table.questionText)),
    check(
      "quiz_submission_answers_answer_check",
      sql`num_nonnulls(${table.answerId}, ${table.answerText}, ${table.answerScore}) IN (0, 3)`,
    ),
    check("quiz_submission_answers_free_text_check", sql`num_nonnulls(${table.answerId}, ${table.freeText}) <= 1`),
    check("quiz_submission_answers_free_text_not_blank_check", isNotBlank(table.freeText)),
  ],
);
