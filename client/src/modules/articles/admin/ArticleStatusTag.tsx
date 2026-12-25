import { useTranslation } from "react-i18next";
import { ARTICLE_STATUS, type ArticleStatus } from "@shared/constants/article.const";
import { Tag } from "../../../components/ui/Tag";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";

const TONE_BY_STATUS = {
  [ARTICLE_STATUS.DRAFT]: "warning",
  [ARTICLE_STATUS.PUBLISHED]: "success",
  [ARTICLE_STATUS.ARCHIVED]: "neutral",
} as const satisfies Record<ArticleStatus, string>;

/** Status članka ili kategorije. */
export function ArticleStatusTag({ status }: { status: ArticleStatus }) {
  const { t } = useTranslation(I18N_NAMESPACE.ARTICLES);
  return (
    <Tag tone={TONE_BY_STATUS[status]} hasDot>
      {t(`status.${status}`)}
    </Tag>
  );
}
