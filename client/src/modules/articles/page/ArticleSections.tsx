import { useId } from "react";
import { useTranslation } from "react-i18next";
import type { PublicArticleDetails } from "@shared/api/articleContract";
import { articlePath } from "@shared/constants/article.const";
import { getBlockPageTitle, getTabTitle } from "@shared/pages/pageTitle";
import type { PageBlock } from "@shared/validation/pageBlock.schema";
import type { PageSeo } from "@shared/validation/pageSeo.schema";
import { PageTitle } from "../../../components/ui/PageTitle";
import { useDocumentTitle } from "../../../components/ui/useDocumentTitle";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { BlockZone } from "../../public-pages/blocks/BlockZone";
import { PageTitleSection } from "../../public-pages/content/HeadingLevel";
import { ShareButton } from "../../public-pages/content/SharePageButton";
import { useIsEditing, usePageValue } from "../../public-pages/editor/PageContentContext";

interface ArticleSectionsProps {
  article: PublicArticleDetails;
  isPublished: boolean;
  canEdit: boolean;
}

/** Dijelovi stranice članka; isti u pregledu i u uređivanju. */
export function ArticleSections({ article, isPublished, canEdit }: ArticleSectionsProps) {
  const isEditing = useIsEditing();
  return (
    <>
      {isPublished && !isEditing && <ShareButton path={articlePath(article.slug)} title={article.title} className="pt-4" />}
      {!isEditing && <ArticleIntro article={article} canEdit={canEdit} />}
      <PageTitleSection>
        <BlockZone name="blocks" />
      </PageTitleSection>
      {/* Zadnji, jer i naslov u uvodu upisuje karticu browsera. */}
      <ArticleTabTitle title={article.title} />
    </>
  );
}

/** Članak bez vidljivih blokova pokazuje naslov i kratki opis; inače naslov nosi blok „Naslov“, a bez njega samo čitač ekrana. */
function ArticleIntro({ article: { title, shortDescription }, canEdit }: Pick<ArticleSectionsProps, "article" | "canEdit">) {
  const { t } = useTranslation(I18N_NAMESPACE.ARTICLES);
  const titleId = useId();
  const blocks = usePageValue<PageBlock[]>("blocks");

  if (blocks.some(({ isHidden }) => !isHidden)) {
    return getBlockPageTitle(blocks, "") === "" ? <PageTitle id={titleId} title={title} className="sr-only" /> : null;
  }
  return (
    <div className="mx-auto max-w-page space-y-4 py-10 text-center">
      <PageTitle id={titleId} title={title} />
      {shortDescription && <p className="text-base whitespace-pre-line wrap-anywhere">{shortDescription}</p>}
      <p className="text-muted">{t(canEdit ? "page.emptyForEditor" : "page.empty")}</p>
    </div>
  );
}

function ArticleTabTitle({ title }: { title: string }) {
  useDocumentTitle(getTabTitle(usePageValue<PageSeo>("seo"), title));
  return null;
}
