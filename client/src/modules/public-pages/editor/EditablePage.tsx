import { useEffect, useRef, useState, type ReactNode } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { pageEditAction } from "@shared/access/publicPageAccess";
import type { PublicPageKey } from "@shared/constants/publicPage.const";
import { getPageDefaults } from "@shared/pages/pageTitle";
import {
  PAGE_CONTENT_SCHEMA,
  type PageContent,
  type PageContentInput,
  type PageContentMap,
} from "@shared/validation/pageContent.schema";
import { queryKeys } from "../../../api/queryKeys";
import { Alert } from "../../../components/ui/Alert";
import { LoadError } from "../../../components/ui/LoadError";
import { LoadingState } from "../../../components/ui/LoadingState";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { useCan } from "../../access/useMyAccess";
import { savePageContent } from "../publicPages.api";
import { usePageContent, usePageDraft } from "../usePageContent";
import { EditPageButton } from "./EditPageButton";
import { PageViewProvider } from "./PageContentContext";
import { PageEditor } from "./PageEditor";

interface EditablePageProps<Key extends PublicPageKey> {
  pageKey: Key;
  /** Važi dok stranica nije nijednom sačuvana. */
  defaultContent: PageContentMap[Key];
  /** Stranica složena od `Editable…` dijelova; ista u pregledu i u uređivanju. */
  children: ReactNode;
}

/** Bilo koja javna stranica; osoba s pravom vidi i dugme za uređivanje. */
export function EditablePage<Key extends PublicPageKey>(props: EditablePageProps<Key>) {
  // Tip stranice i njenog sadržaja važi za poziv; ovdje se svaka obrađuje isto.
  const { pageKey, defaultContent, children }: EditablePageProps<PublicPageKey> = props;
  const { t } = useTranslation(I18N_NAMESPACE.PUBLIC_PAGES);
  const queryClient = useQueryClient();
  const canEdit = useCan(pageEditAction(pageKey));
  const saved = usePageDraft(pageKey, canEdit);
  const published = usePageContent(pageKey, !canEdit);
  const { data, error, refetch } = canEdit ? saved : published;
  const [isSaved, setIsSaved] = useState(false);
  /** Sadržaj i verzija od kojih je uređivanje krenulo; kasnije učitavanje ih ne mijenja. */
  const [draft, setDraft] = useState<{ content: PageContent; version: number } | null>(null);
  const isEditing = draft !== null;

  // Dugmad uređivanja nestaju, pa se fokus vraća na dugme kojim je uređivanje počelo.
  const editButton = useRef<HTMLButtonElement>(null);
  const wasEditing = useRef(false);
  useEffect(() => {
    if (wasEditing.current && !isEditing) {
      editButton.current?.focus({ preventScroll: true });
      window.scrollTo(0, 0);
    }
    wasEditing.current = isEditing;
  }, [isEditing]);

  if (!data) return error ? <LoadError error={error} onRetry={() => void refetch()} /> : <LoadingState />;

  const content = data.content ?? defaultContent;
  const reload = () => queryClient.invalidateQueries({ queryKey: queryKeys.publicPages.draft(pageKey) });
  if (draft) {
    return (
      <PageEditor<PageContentInput, PageContent>
        schema={PAGE_CONTENT_SCHEMA[pageKey]}
        content={draft.content}
        getSeoDefaults={(current) => getPageDefaults(current, t(`page.${pageKey}`))}
        save={(next) => savePageContent(pageKey, { content: next, version: draft.version })}
        reload={reload}
        onSaved={() => {
          setDraft(null);
          setIsSaved(true);
        }}
        onCancel={() => setDraft(null)}
      >
        {children}
      </PageEditor>
    );
  }

  return (
    <>
      {canEdit && saved.data && (
        <EditPageButton
          ref={editButton}
          onClick={() => {
            setIsSaved(false);
            setDraft({ content, version: saved.data.version });
          }}
        />
      )}
      <Alert tone="success">{isSaved && t("editor.saved")}</Alert>
      <PageViewProvider content={content}>{children}</PageViewProvider>
    </>
  );
}
