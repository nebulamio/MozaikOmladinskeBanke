import type { Writable } from "node:stream";
import ExcelJS from "exceljs";
import type { QuizStats } from "@shared/api/quizContract";
import { DEFAULT_LOCALE } from "@shared/constants/locale.const";
import { QUIZ_QUESTION_TYPE } from "@shared/constants/quiz.const";
import { toAppTime } from "@shared/time/appTime";
import type { QuizSubmissionFilter } from "@shared/validation/quizQuery.schema";
import { db } from "../../db/client";
import { tooManySubmissionsToExport } from "./quizErrors";
import { QUIZ_EXPORT_TEXTS } from "./quizExportTexts";
import {
  findSubmissionAnswers,
  findSubmissionIds,
  findSubmissionsByIds,
  hasSubmissionBanks,
  type SubmissionRow,
} from "./quizSubmissions.repository";
import { getSubmissionStats, requireQuiz, toSubmissionAnswer } from "./quizSubmissions.service";
import type { QuizRow } from "./quizzes.repository";

const MAX_ROWS = 50_000;
/** Odgovori se čitaju po dijelovima, da veliki izvoz ne stoji cijeli u memoriji. */
const CHUNK_SIZE = 2_000;
const TEXTS = QUIZ_EXPORT_TEXTS[DEFAULT_LOCALE];

const TEXT_FORMAT = "@";
const DATE_FORMAT = "dd.mm.yyyy. hh:mm";
const SHARE_FORMAT = "0%";
const FORMULA_START = /^[=+\-@\t\r]/;
const COLUMN_WIDTH = { narrow: 11, normal: 24, wide: 42 } as const;
/** Naslov kolone ostaje vidljiv dok se list skrola. */
const FROZEN_HEADER: Partial<ExcelJS.WorksheetView>[] = [{ state: "frozen", ySplit: 1 }];

type Cell = string | number | Date | null;
type ColumnWidth = keyof typeof COLUMN_WIDTH;

/** Tekst osobe koji liči na formulu dobija oblik teksta, da ostane tekst i kad se ćelija u Excelu uredi. */
function addRow(sheet: ExcelJS.Worksheet, cells: readonly Cell[]): void {
  const row = sheet.addRow(cells);
  cells.forEach((cell, index) => {
    if (typeof cell === "string" && FORMULA_START.test(cell)) row.getCell(index + 1).numFmt = TEXT_FORMAT;
    if (cell instanceof Date) row.getCell(index + 1).numFmt = DATE_FORMAT;
  });
  row.commit();
}

function addSheet(workbook: ExcelJS.stream.xlsx.WorkbookWriter, name: string, columns: readonly [string, ColumnWidth][]) {
  const sheet = workbook.addWorksheet(name, { views: FROZEN_HEADER });
  sheet.columns = columns.map(([, width]) => ({ width: COLUMN_WIDTH[width] }));
  const header = sheet.addRow(columns.map(([title]) => title));
  header.font = { bold: true };
  header.commit();
  return sheet;
}

/** Excel nema vremensku zonu, pa ćelija dobija ono što u tom trenutku pokazuje sat u zoni aplikacije. */
const toExcelTime = (instant: Date) => new Date(`${toAppTime(instant)}:00Z`);

const withPoints = (text: string | null, score: number | null) =>
  text !== null && score !== null ? `${text} (+${score})` : text;

function submissionCells(quiz: QuizRow, hasBank: boolean, row: SubmissionRow): Cell[] {
  return [
    row.id,
    row.user ? `${row.user.firstName} ${row.user.lastName}` : TEXTS.visitor,
    row.email,
    ...(hasBank ? [row.bankPlace] : []),
    quiz.title,
    row.attemptNumber,
    row.totalScore,
    row.result?.type ? TEXTS.resultType[row.result.type] : null,
    row.result?.name ?? null,
    toExcelTime(row.createdAt),
  ];
}

interface ExportData {
  quiz: QuizRow;
  /** Bar jedna predaja ovog kviza ima banku. */
  hasBank: boolean;
  submissionIds: number[];
  stats: QuizStats;
}

async function writeSubmissions(workbook: ExcelJS.stream.xlsx.WorkbookWriter, data: ExportData) {
  const { quiz, hasBank, submissionIds, stats } = data;
  const { column } = TEXTS;
  const sheet = addSheet(workbook, TEXTS.resultsSheet, [
    [column.id, "narrow"],
    [column.person, "normal"],
    [column.email, "normal"],
    ...(hasBank ? [[column.bank, "normal"] as [string, ColumnWidth]] : []),
    [column.quiz, "normal"],
    [column.attempt, "narrow"],
    [column.score, "narrow"],
    [column.resultType, "narrow"],
    [column.resultName, "normal"],
    [column.date, "normal"],
    ...stats.questions.map(({ text }, index): [string, ColumnWidth] => [`${index + 1}. ${text}`, "wide"]),
  ]);
  for (let start = 0; start < submissionIds.length; start += CHUNK_SIZE) {
    const ids = submissionIds.slice(start, start + CHUNK_SIZE);
    const [rows, answers] = await Promise.all([findSubmissionsByIds(db, ids), findSubmissionAnswers(db, ids)]);
    const answerTexts = new Map(
      answers.map((row) => {
        const { answerText, score } = toSubmissionAnswer(row);
        return [`${row.submissionId}:${row.questionId}`, withPoints(answerText, score)];
      }),
    );
    for (const row of rows) {
      addRow(sheet, [
        ...submissionCells(quiz, hasBank, row),
        ...stats.questions.map(({ id }) => answerTexts.get(`${row.id}:${id}`) ?? null),
      ]);
    }
  }
  sheet.commit();
}

function writeStats(workbook: ExcelJS.stream.xlsx.WorkbookWriter, { submissionCount, questions }: QuizStats): void {
  const { statsColumn } = TEXTS;
  const sheet = addSheet(workbook, TEXTS.statsSheet, [
    [statsColumn.number, "narrow"],
    [statsColumn.step, "normal"],
    [statsColumn.question, "wide"],
    [statsColumn.answered, "narrow"],
    [statsColumn.answer, "wide"],
    [statsColumn.count, "narrow"],
    [statsColumn.share, "narrow"],
  ]);
  sheet.getColumn(Object.keys(statsColumn).length).numFmt = SHARE_FORMAT;
  addRow(sheet, [TEXTS.submissionCount, null, null, submissionCount]);
  questions.forEach(({ stepTitle, text, type, answeredCount, answers }, index) => {
    const question: Cell[] = [index + 1, stepTitle, text, answeredCount];
    if (type === QUIZ_QUESTION_TYPE.TEXT) return addRow(sheet, [...question, TEXTS.freeText, answeredCount]);
    for (const answer of answers) {
      addRow(sheet, [...question, answer.text, answer.count, answeredCount === 0 ? 0 : answer.count / answeredCount]);
    }
  });
  sheet.commit();
}

/** Podaci se provjeravaju prije pisanja: kad fajl krene, greška više ne može postati odgovor s porukom. */
export async function prepareExport(filter: QuizSubmissionFilter): Promise<ExportData> {
  const quiz = await requireQuiz(filter.quizId);
  const [hasBank, submissionIds, stats] = await Promise.all([
    hasSubmissionBanks(db, quiz.id),
    findSubmissionIds(db, filter, MAX_ROWS + 1),
    getSubmissionStats(filter),
  ]);
  if (submissionIds.length > MAX_ROWS) throw tooManySubmissionsToExport();
  return { quiz, hasBank, submissionIds, stats };
}

/** List s predajama (kolona po pitanju) i list s analitikom. */
export async function writeExport(data: ExportData, stream: Writable): Promise<void> {
  const workbook = new ExcelJS.stream.xlsx.WorkbookWriter({ stream, useStyles: true });
  await writeSubmissions(workbook, data);
  writeStats(workbook, data.stats);
  await workbook.commit();
}
