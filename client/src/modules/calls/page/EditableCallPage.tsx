import { useEffect, useRef, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { ACTION } from "@shared/access/catalog";
import type { PublicCallDetails } from "@shared/api/callContract";
import { callPageSchema, EMPTY_CALL_PAGE, type CallPageContent } from "@shared/validation/callPage.schema";
import { queryKeys } from "../../../api/queryKeys";
import { Alert } from "../../../components/ui/Alert";
import { LoadError } from "../../../components/ui/LoadError";
import { LoadingState } from "../../../components/ui/LoadingState";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { useCan } from "../../access/useMyAccess";
import { EditPageButton } from "../../public-pages/editor/EditPageButton";
import { PageViewProvider } from "../../public-pages/editor/PageContentContext";
import { PageEditor } from "../../public-pages/editor/PageEditor";
import { fetchCallPageDraft, saveCallPage } from "../calls.api";
import { CallPageSections } from "./CallPageSections";

/** Stranica poziva; osoba s pravom vidi i dugme za uređivanje. Isti tok kao `EditablePage` javnih stranica. */
export function EditableCallPage({ call }: { call: PublicCallDetails }) {
  const { t } = useTranslation(I18N_NAMESPACE.PUBLIC_PAGES);
  const queryClient = useQueryClient();
  const canEdit = useCan(ACTION.PUBLIC_PAGES_EDIT);
  /** Cijeli sadržaj, i sakriveni blokovi, s verzijom; server ga daje samo osobi koja smije uređivati. */
  const saved = useQuery({
    queryKey: queryKeys.calls.page(call.id),
    queryFn: () => fetchCallPageDraft(call.id),
    enabled: canEdit,
  });
  const [isSaved, setIsSaved] = useState(false);
  /** Sadržaj i verzija od kojih je uređivanje krenulo; kasnije učitavanje ih ne mijenja. */
  const [draft, setDraft] = useState<{ content: CallPageContent; version: number } | null>(null);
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

  if (canEdit && !saved.data) {
    return saved.error ? <LoadError error={saved.error} onRetry={() => void saved.refetch()} /> : <LoadingState />;
  }

  if (draft) {
    return (
      <PageEditor
        schema={callPageSchema}
        content={draft.content}
        getSeoDefaults={() => ({ title: call.title, description: call.description })}
        save={(next) => saveCallPage(call.id, { content: next, version: draft.version })}
        // Posjetioci čitaju sadržaj iz podataka poziva, pa se osvježava i on.
        reload={async () => {
          await Promise.all([
            queryClient.invalidateQueries({ queryKey: queryKeys.calls.page(call.id) }),
            queryClient.invalidateQueries({ queryKey: queryKeys.calls.publicDetails(call.slug) }),
          ]);
        }}
        onSaved={() => {
          setDraft(null);
          setIsSaved(true);
        }}
        onCancel={() => setDraft(null)}
      >
        <CallPageSections call={call} />
      </PageEditor>
    );
  }

  const content = (canEdit ? saved.data?.content : call.page) ?? EMPTY_CALL_PAGE;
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
      <PageViewProvider content={content}>
        <CallPageSections call={call} />
      </PageViewProvider>
    </>
  );
}
