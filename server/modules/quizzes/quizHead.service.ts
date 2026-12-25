import { quizPath } from "@shared/constants/quiz.const";
import { db } from "../../db/client";
import { getRecordHead, type RecordHeadData } from "../public-pages/head/recordHead";
import { findPublishedQuiz } from "./quizzes.repository";

/** Oznake u `<head>` za javnu stranicu kviza; `null` = adresa nije objavljen kviz. */
export const getQuizHead = (requestPath: string): Promise<string | null> =>
  getRecordHead(requestPath, {
    pathOf: quizPath,
    recordName: "quiz",
    fallback: { title: null, description: "" },
    find: findQuiz,
  });

/** Kviz nema ni opis ni sliku. */
async function findQuiz(slug: string): Promise<RecordHeadData | null> {
  const quiz = await findPublishedQuiz(db, slug);
  return quiz ? { title: quiz.title, description: "", image: null, seo: null } : null;
}
