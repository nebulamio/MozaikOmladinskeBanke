import { useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import type { PublicArticle, PublicArticleCategory } from "@shared/api/articleContract";
import { articlePath, PUBLIC_ARTICLES_PAGE_SIZE } from "@shared/constants/article.const";
import type { BlockData } from "@shared/validation/pageBlock.schema";
import { queryKeys } from "../../../api/queryKeys";
import { ListFrame } from "../../../components/list/ListFrame";
import { LoadError } from "../../../components/ui/LoadError";
import { LoadingState } from "../../../components/ui/LoadingState";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { fetchPublicArticleCategories, fetchPublicArticles } from "../../articles/articles.api";
import { PageImageView } from "../../images/PageImageView";
import { ContentIconView } from "../content/ContentIconView";
import { PANEL_STYLE, tintStyle } from "../content/contentStyles";
import { useContentHeadingTag } from "../content/HeadingLevel";
import { useIsPreview, usePageValue } from "../editor/PageContentContext";
import type { BlockViewProps } from "./blockViews";
import { BlockItems, BlockTitle } from "./ListBlocks";

/** Blok „Kategorije i članci“: izbor objavljene kategorije i kartice njenih objavljenih članaka. */
export function ArticlesBlock({ name }: BlockViewProps) {
  return (
    <div>
      <BlockTitle name={name} />
      <BlockItems name={name}>
        <Categories name={name} />
      </BlockItems>
    </div>
  );
}

function Categories({ name }: BlockViewProps) {
  const { t } = useTranslation(I18N_NAMESPACE.ARTICLES);
  const { chipColor, linkColor } = usePageValue<BlockData["articles"]>(name);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const { data: categories, error, refetch } = useQuery({
    queryKey: queryKeys.articles.publicCategories,
    queryFn: fetchPublicArticleCategories,
  });

  if (!categories) return error ? <LoadError error={error} onRetry={() => void refetch()} /> : <LoadingState />;
  // Kategorija koja u međuvremenu nije više objavljena prepušta mjesto prvoj.
  const selected = categories.find(({ id }) => id === selectedId) ?? categories[0];
  if (!selected) return <p className="text-muted">{t("block.noCategories")}</p>;

  return (
    <div className="space-y-4">
      <div role="group" aria-label={t("block.categories")} className="flex flex-wrap gap-2">
        {categories.map((category) => (
          <CategoryButton
            key={category.id}
            category={category}
            isSelected={category.id === selected.id}
            color={chipColor}
            onSelect={() => setSelectedId(category.id)}
          />
        ))}
      </div>
      {selected.description && <p className="whitespace-pre-line wrap-anywhere text-muted">{selected.description}</p>}
      {/* Druga kategorija kreće od svoje prve stranice. */}
      <CategoryArticles key={selected.id} categoryId={selected.id} linkColor={linkColor} />
    </div>
  );
}

interface CategoryButtonProps {
  category: PublicArticleCategory;
  isSelected: boolean;
  color: string;
  onSelect: () => void;
}

function CategoryButton({ category: { name, icon }, isSelected, color, onSelect }: CategoryButtonProps) {
  return (
    <button
      type="button"
      aria-pressed={isSelected}
      onClick={onSelect}
      style={isSelected ? tintStyle(color, 10, 40) : undefined}
      className={`inline-flex min-h-touch max-w-full items-center gap-2 rounded-chip border px-4 py-1.5 text-left font-semibold ${isSelected ? "" : "border-divider bg-card text-muted hover:text-ink"}`}
    >
      {icon && <ContentIconView value={icon} />}
      <span className="min-w-0 wrap-anywhere">{name}</span>
    </button>
  );
}

function CategoryArticles({ categoryId, linkColor }: { categoryId: number; linkColor: string }) {
  const { t } = useTranslation(I18N_NAMESPACE.ARTICLES);
  const [page, setPage] = useState(1);
  const query = { categoryId, page, pageSize: PUBLIC_ARTICLES_PAGE_SIZE };
  const list = useQuery({
    queryKey: queryKeys.articles.publicList(query),
    queryFn: () => fetchPublicArticles(query),
    placeholderData: keepPreviousData,
  });
  return (
    <ListFrame query={list} onPageChange={setPage} emptyText={t("block.noArticles")}>
      {(articles) => (
        <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(21rem,100%),1fr))] gap-4">
          {articles.map((article) => (
            <li key={article.id} className={`flex min-w-0 flex-col gap-3 bg-card p-4 ${PANEL_STYLE}`}>
              <ArticleCard article={article} linkColor={linkColor} />
            </li>
          ))}
        </ul>
      )}
    </ListFrame>
  );
}

function ArticleCard({ article: { slug, title, shortDescription, image }, linkColor }: { article: PublicArticle; linkColor: string }) {
  const { t } = useTranslation(I18N_NAMESPACE.ARTICLES);
  const { t: tPage } = useTranslation(I18N_NAMESPACE.PUBLIC_PAGES);
  const isPreview = useIsPreview();
  const Heading = useContentHeadingTag();
  const linkLook = { className: "mt-auto inline-flex min-h-touch items-center self-start font-semibold", style: { color: linkColor } };
  return (
    <>
      <Heading className="font-heading text-lg font-bold wrap-anywhere">{title}</Heading>
      {image && <PageImageView image={image} alt="" className="aspect-video w-full rounded-field object-cover" />}
      {shortDescription && <p className="line-clamp-3 wrap-anywhere text-muted">{shortDescription}</p>}
      {isPreview ? (
        <span {...linkLook}>{t("block.readMore")}</span>
      ) : (
        <a href={articlePath(slug)} target="_blank" rel="noopener" {...linkLook}>
          {t("block.readMore")}
          <span className="sr-only">
            : {title} ({tPage("link.newTab")})
          </span>
        </a>
      )}
    </>
  );
}
