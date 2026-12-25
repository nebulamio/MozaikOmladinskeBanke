import { useTranslation } from "react-i18next";
import { ARTICLE_STATUS } from "@shared/constants/article.const";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";

/** Statusi za padajući izbor; isti za članak i kategoriju. */
export function useStatusOptions() {
  const { t } = useTranslation(I18N_NAMESPACE.ARTICLES);
  return Object.values(ARTICLE_STATUS).map((status) => ({ value: status, label: t(`status.${status}`) }));
}
