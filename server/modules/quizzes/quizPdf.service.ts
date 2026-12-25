import { DEFAULT_LOCALE } from "@shared/constants/locale.const";
import { formatAppTime } from "@shared/time/appTime";
import { renderResponsePdf } from "../../pdf/responsePdf";
import { QUIZ_EXPORT_TEXTS } from "./quizExportTexts";
import { getSubmission } from "./quizSubmissions.service";

const { pdf: TEXTS, visitor: VISITOR } = QUIZ_EXPORT_TEXTS[DEFAULT_LOCALE];

/** Jedan popunjen kviz: osoba, rezultat i svi odgovori. */
export async function buildSubmissionPdf(submissionId: number): Promise<Buffer> {
  const { id, user, email, bankPlace, attemptNumber, totalScore, result, createdAt, quizTitle, answers } =
    await getSubmission(submissionId);
  const hasScoring = answers.some(({ score }) => score !== null);
  return renderResponsePdf({
    kind: TEXTS.kind,
    title: quizTitle,
    details: [
      { label: TEXTS.person, value: user ? `${user.firstName} ${user.lastName}` : VISITOR },
      { label: TEXTS.email, value: email },
      ...(user ? [{ label: TEXTS.personId, value: `#${user.id}` }] : []),
      ...(bankPlace === null ? [] : [{ label: TEXTS.bank, value: bankPlace }]),
      { label: TEXTS.date, value: formatAppTime(new Date(createdAt)) },
      { label: TEXTS.attempt, value: String(attemptNumber) },
      ...(result ? [{ label: TEXTS.result, value: result.name }] : []),
      ...(hasScoring ? [{ label: TEXTS.score, value: String(totalScore) }] : []),
      { label: TEXTS.id, value: String(id) },
    ],
    answersTitle: TEXTS.answers,
    answers: answers.map(({ questionText, answerText, score }) => ({
      question: questionText,
      answer: answerText,
      note: score === null ? null : `${TEXTS.points}: ${score}`,
    })),
  });
}
