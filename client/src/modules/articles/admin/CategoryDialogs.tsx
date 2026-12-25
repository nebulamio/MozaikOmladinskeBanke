import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { SCREEN } from "@shared/access/catalog";
import type { ArticleCategoryDetails, ArticleCategoryListItem } from "@shared/api/articleContract";
import { queryKeys } from "../../../api/queryKeys";
import { ConfirmDialog } from "../../../components/ui/ConfirmDialog";
import { Dialog } from "../../../components/ui/Dialog";
import { LoadError } from "../../../components/ui/LoadError";
import { LoadingState } from "../../../components/ui/LoadingState";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { useScreenTexts } from "../../access/useScreenTexts";
import { createCategory, deleteCategory, fetchCategory, updateCategory } from "../articles.api";
import { CategoryFormDialog } from "./CategoryFormDialog";
import { useCategoryForm } from "./useCategoryForm";

export type OpenCategoryDialog = { kind: "create" } | { kind: "edit" | "delete"; category: ArticleCategoryListItem };

interface CategoryDialogsProps {
  open: OpenCategoryDialog;
  onClose: () => void;
  /** Poruka o uspjehu; dijalog se zatvara. */
  onDone: (message: string) => void;
}

export function CategoryDialogs({ open, onClose, onDone }: CategoryDialogsProps) {
  const { t } = useTranslation(I18N_NAMESPACE.ARTICLES);
  const queryClient = useQueryClient();

  /** Dijalog se zatvara poslije osvježene liste, da fokus ne vrati na red kojeg više nema. */
  async function finish(message: string): Promise<void> {
    await queryClient.invalidateQueries({ queryKey: queryKeys.articles.views });
    onDone(message);
  }

  if (open.kind === "create") {
    return <CreateCategoryDialog onSaved={(name) => finish(t("categoryDone.created", { title: name }))} onClose={onClose} />;
  }
  const { id, name } = open.category;
  if (open.kind === "edit") {
    return (
      <LoadedCategoryDialog
        category={open.category}
        onSaved={(saved) => finish(t("categoryDone.updated", { title: saved }))}
        onClose={onClose}
      />
    );
  }
  return (
    <ConfirmDialog
      title={t("deleteCategory.title")}
      text={t("deleteCategory.text", { title: name })}
      confirmLabel={t("deleteCategory.confirm")}
      isDangerous
      onConfirm={() => deleteCategory(id)}
      onDone={() => finish(t("categoryDone.deleted", { title: name }))}
      onClose={onClose}
    />
  );
}

interface FormDialogProps {
  onSaved: (name: string) => Promise<void>;
  onClose: () => void;
}

function CreateCategoryDialog({ onSaved, onClose }: FormDialogProps) {
  const { t } = useTranslation(I18N_NAMESPACE.ARTICLES);
  const categoryForm = useCategoryForm({ save: createCategory, onSaved });
  return <CategoryFormDialog title={t("button.createCategory")} categoryForm={categoryForm} isNew onClose={onClose} />;
}

/** Forma se otvara tek s podacima sa servera, jer nose verziju koju server provjerava. */
function LoadedCategoryDialog({ category, onSaved, onClose }: FormDialogProps & { category: ArticleCategoryListItem }) {
  const { title: screenTitle } = useScreenTexts(SCREEN.ARTICLE_CATEGORIES);
  const { data, error, refetch } = useQuery({
    queryKey: queryKeys.articles.categoryDetails(category.id),
    queryFn: () => fetchCategory(category.id),
    // Dok je dijalog otvoren, ponovno čitanje ne smije pregaziti započet unos.
    gcTime: 0,
    staleTime: Infinity,
  });
  if (data) return <EditCategoryDialog category={data} onSaved={onSaved} onClose={onClose} />;
  return (
    <Dialog title={category.name} eyebrow={screenTitle} layout="panel" onClose={onClose}>
      {error ? <LoadError error={error} onRetry={() => void refetch()} /> : <LoadingState />}
    </Dialog>
  );
}

function EditCategoryDialog({ category, onSaved, onClose }: FormDialogProps & { category: ArticleCategoryDetails }) {
  const categoryForm = useCategoryForm({
    category,
    save: (input) => updateCategory(category.id, { ...input, version: category.version }),
    onSaved,
  });
  return <CategoryFormDialog title={category.name} categoryForm={categoryForm} isNew={false} onClose={onClose} />;
}
