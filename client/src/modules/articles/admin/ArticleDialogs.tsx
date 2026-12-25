import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { SCREEN } from "@shared/access/catalog";
import type { ArticleDetails, ArticleListItem } from "@shared/api/articleContract";
import { queryKeys } from "../../../api/queryKeys";
import { ConfirmDialog } from "../../../components/ui/ConfirmDialog";
import { Dialog } from "../../../components/ui/Dialog";
import { LoadError } from "../../../components/ui/LoadError";
import { LoadingState } from "../../../components/ui/LoadingState";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { useScreenTexts } from "../../access/useScreenTexts";
import { createArticle, deleteArticle, fetchArticle, updateArticle } from "../articles.api";
import { ArticleFormDialog } from "./ArticleFormDialog";
import { useArticleForm } from "./useArticleForm";

export type OpenArticleDialog = { kind: "create" } | { kind: "edit" | "delete"; article: ArticleListItem };

interface ArticleDialogsProps {
  open: OpenArticleDialog;
  onClose: () => void;
  /** Poruka o uspjehu; dijalog se zatvara. */
  onDone: (message: string) => void;
}

export function ArticleDialogs({ open, onClose, onDone }: ArticleDialogsProps) {
  const { t } = useTranslation(I18N_NAMESPACE.ARTICLES);
  const queryClient = useQueryClient();

  /** Dijalog se zatvara poslije osvježene liste, da fokus ne vrati na red kojeg više nema. */
  async function finish(message: string): Promise<void> {
    await queryClient.invalidateQueries({ queryKey: queryKeys.articles.views });
    onDone(message);
  }

  if (open.kind === "create") {
    return <CreateArticleDialog onSaved={(title) => finish(t("articleDone.created", { title }))} onClose={onClose} />;
  }
  const { id, title } = open.article;
  if (open.kind === "edit") {
    return (
      <LoadedArticleDialog
        article={open.article}
        onSaved={(saved) => finish(t("articleDone.updated", { title: saved }))}
        onClose={onClose}
      />
    );
  }
  return (
    <ConfirmDialog
      title={t("deleteArticle.title")}
      text={t("deleteArticle.text", { title })}
      confirmLabel={t("deleteArticle.confirm")}
      isDangerous
      onConfirm={() => deleteArticle(id)}
      onDone={() => finish(t("articleDone.deleted", { title }))}
      onClose={onClose}
    />
  );
}

interface FormDialogProps {
  onSaved: (title: string) => Promise<void>;
  onClose: () => void;
}

function CreateArticleDialog({ onSaved, onClose }: FormDialogProps) {
  const { t } = useTranslation(I18N_NAMESPACE.ARTICLES);
  const articleForm = useArticleForm({ save: createArticle, onSaved });
  return <ArticleFormDialog title={t("button.createArticle")} articleForm={articleForm} isNew onClose={onClose} />;
}

/** Forma se otvara tek s podacima sa servera, jer nose verziju koju server provjerava. */
function LoadedArticleDialog({ article, onSaved, onClose }: FormDialogProps & { article: ArticleListItem }) {
  const { title: screenTitle } = useScreenTexts(SCREEN.ARTICLES);
  const { data, error, refetch } = useQuery({
    queryKey: queryKeys.articles.details(article.id),
    queryFn: () => fetchArticle(article.id),
    // Dok je dijalog otvoren, ponovno čitanje ne smije pregaziti započet unos.
    gcTime: 0,
    staleTime: Infinity,
  });
  if (data) return <EditArticleDialog article={data} onSaved={onSaved} onClose={onClose} />;
  return (
    <Dialog title={article.title} eyebrow={screenTitle} layout="panel" onClose={onClose}>
      {error ? <LoadError error={error} onRetry={() => void refetch()} /> : <LoadingState />}
    </Dialog>
  );
}

function EditArticleDialog({ article, onSaved, onClose }: FormDialogProps & { article: ArticleDetails }) {
  const articleForm = useArticleForm({
    article,
    save: (input) => updateArticle(article.id, { ...input, version: article.version }),
    onSaved,
  });
  return <ArticleFormDialog title={article.title} articleForm={articleForm} isNew={false} onClose={onClose} />;
}
