import { useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { ACTION } from "@shared/access/catalog";
import type { ArticleDraft, PublicArticleDetails } from "@shared/api/articleContract";
import { ARTICLE_STATUS } from "@shared/constants/article.const";
import { blockPageSchema, EMPTY_BLOCK_PAGE } from "@shared/validation/pageContent.schema";
import { queryKeys } from "../../../api/queryKeys";
import { PageNotice } from "../../../components/ui/Alert";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { useCan } from "../../access/useMyAccess";
import { EditableContent } from "../../public-pages/editor/EditableContent";
import { saveArticlePage } from "../articles.api";
import { ArticleSections } from "./ArticleSections";

/** Članak s napomenom o statusu; bez prava na pregled članaka stiže samo objavljen, bez statusa i verzije. */
export function EditableArticle({ article }: { article: PublicArticleDetails | ArticleDraft }) {
  const { t } = useTranslation(I18N_NAMESPACE.ARTICLES);
  const queryClient = useQueryClient();
  const canEdit = useCan(ACTION.ARTICLES_EDIT);
  const draft = "contentVersion" in article ? article : null;
  const isPublished = !draft || draft.status === ARTICLE_STATUS.PUBLISHED;
  const { id, title, shortDescription, content } = article;

  return (
    <div className="mx-auto w-full max-w-screen">
      {draft && !isPublished && (
        <PageNotice tone="info">{t("page.unpublished", { status: t(`status.${draft.status}`) })}</PageNotice>
      )}
      <EditableContent
        schema={blockPageSchema}
        content={content ?? EMPTY_BLOCK_PAGE}
        version={canEdit ? draft?.contentVersion : undefined}
        getSeoDefaults={() => ({ title, description: shortDescription ?? "" })}
        save={(update) => saveArticlePage(id, update)}
        reload={() => queryClient.invalidateQueries({ queryKey: queryKeys.articles.views })}
      >
        <ArticleSections article={article} isPublished={isPublished} canEdit={canEdit} />
      </EditableContent>
    </div>
  );
}
