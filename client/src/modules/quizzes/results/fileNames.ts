import { APP_TIME_ZONE } from "@shared/constants/timeZone.const";
import { dashedSlug } from "@shared/text/slug";
import { i18n } from "../../../i18n";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";

/** Datum u obliku GGGG-MM-DD, da se fajlovi poredaju po vremenu. */
const FILE_DATE = new Intl.DateTimeFormat("sv-SE", { timeZone: APP_TIME_ZONE });

export const excelFileName = (quizTitle: string) =>
  i18n.t("submission.excelFile", { ns: I18N_NAMESPACE.QUIZZES, quiz: dashedSlug(quizTitle), date: FILE_DATE.format(new Date()) });

export const pdfFileName = (id: number, person: string) =>
  i18n.t("submission.pdfFile", { ns: I18N_NAMESPACE.QUIZZES, id, person: dashedSlug(person) });
