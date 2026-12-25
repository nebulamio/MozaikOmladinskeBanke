import { useEffect, useRef, useState, type ReactNode } from "react";
import type { DefaultValues, FieldValues } from "react-hook-form";
import { useTranslation } from "react-i18next";
import type { z } from "zod";
import type { PageDefaults } from "@shared/pages/pageTitle";
import type { PageSeo } from "@shared/validation/pageSeo.schema";
import { Alert } from "../../../components/ui/Alert";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { EditPageButton } from "./EditPageButton";
import { PageViewProvider } from "./PageContentContext";
import { PageEditor } from "./PageEditor";

interface EditableContentProps<TInput extends FieldValues, TContent extends FieldValues & { seo: PageSeo }> {
  /** Ista shema iz `shared/` kojom server provjerava sadržaj. */
  schema: z.ZodType<TContent, TInput>;
  content: TContent & DefaultValues<TInput>;
  /** Verzija od koje uređivanje kreće; `undefined` = osoba ne smije uređivati, pa dugmeta nema. */
  version: number | undefined;
  getSeoDefaults: (content: TContent) => PageDefaults;
  save: (update: { content: TContent; version: number }) => Promise<void>;
  reload: () => Promise<void>;
  /** Stranica složena od `Editable…` dijelova; ista u pregledu i u uređivanju. */
  children: ReactNode;
}

/**
 * Stranica koja se uređuje na mjestu: pregled s dugmetom, uređivanje i povratak na pregled.
 * Stranica koja prikazuje različite zapise mora dati `key` po zapisu, da nacrt jednog ne ode u drugi.
 */
export function EditableContent<TInput extends FieldValues, TContent extends FieldValues & { seo: PageSeo }>(
  props: EditableContentProps<TInput, TContent>,
) {
  const { schema, content, version, getSeoDefaults, save, reload, children } = props;
  const { t } = useTranslation(I18N_NAMESPACE.PUBLIC_PAGES);
  const [isSaved, setIsSaved] = useState(false);
  /** Sadržaj i verzija od kojih je uređivanje krenulo; kasnije učitavanje ih ne mijenja. */
  const [draft, setDraft] = useState<{ content: TContent & DefaultValues<TInput>; version: number } | null>(null);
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

  if (draft) {
    return (
      <PageEditor<TInput, TContent>
        schema={schema}
        content={draft.content}
        getSeoDefaults={getSeoDefaults}
        save={(next) => save({ content: next, version: draft.version })}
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
      {version !== undefined && (
        <EditPageButton
          ref={editButton}
          onClick={() => {
            setIsSaved(false);
            setDraft({ content, version });
          }}
        />
      )}
      <Alert tone="success">{isSaved && t("editor.saved")}</Alert>
      <PageViewProvider content={content}>{children}</PageViewProvider>
    </>
  );
}
