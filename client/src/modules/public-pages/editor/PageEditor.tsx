import { useState, type ReactNode } from "react";
import { FormProvider } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { useLocation } from "wouter";
import { ErrorKey } from "@shared/constants/errorKeys.const";
import type { PublicPageKey } from "@shared/constants/publicPage.const";
import { PAGE_CONTENT_SCHEMA, type PageContentMap } from "@shared/validation/pageContent.schema";
import { hasErrorKey } from "../../../api/apiError";
import { useApiForm } from "../../../components/form/useApiForm";
import { Alert } from "../../../components/ui/Alert";
import { BUTTON_STYLE } from "../../../components/ui/buttonStyles";
import { ConfirmDialog } from "../../../components/ui/ConfirmDialog";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { EditorBar } from "./EditorBar";
import { PageContentProvider } from "./PageContentContext";
import { useUnsavedChanges } from "./useUnsavedChanges";

interface PageEditorProps<Key extends PublicPageKey> {
  pageKey: Key;
  /** Sadržaj od kojeg uređivanje kreće. */
  content: PageContentMap[Key];
  save: (content: PageContentMap[Key]) => Promise<void>;
  /** Učitava sačuvan sadržaj. */
  reload: () => Promise<void>;
  onSaved: () => void;
  onCancel: () => void;
  children: ReactNode;
}

/** Uređivanje stranice na mjestu; stoji u DOM-u samo dok uređivanje traje. */
export function PageEditor<Key extends PublicPageKey>(props: PageEditorProps<Key>) {
  const { pageKey, content, save, reload, onSaved, onCancel, children } = props;
  const { t } = useTranslation(I18N_NAMESPACE.PUBLIC_PAGES);
  const { t: tCommon } = useTranslation();
  const [, navigate] = useLocation();
  /** Šta uraditi ako osoba potvrdi odustajanje. */
  const [leave, setLeave] = useState<{ path: string | null } | null>(null);

  const { form, submit, isPending, alertMessage } = useApiForm({
    schema: PAGE_CONTENT_SCHEMA[pageKey],
    defaultValues: content,
    onSubmit: async (values) => {
      try {
        await save(values);
      } catch (error) {
        // Tuđa verzija se učitava odmah, da je osoba vidi čim odustane od svoje.
        if (hasErrorKey(error, ErrorKey.PUBLIC_PAGE.VERSION_CONFLICT)) void reload();
        throw error;
      }
      await reload();
      onSaved();
    },
  });
  const { isDirty } = form.formState;
  useUnsavedChanges(isDirty, (path) => setLeave({ path }));

  function discard(): void {
    onCancel();
    if (leave?.path) navigate(leave.path);
  }

  return (
    <FormProvider {...form}>
      <form
        onSubmit={submit}
        noValidate
        aria-label={t("editor.title")}
        // Ljepljiva traka ne smije prekriti polje ni poruku do koje se skrola.
        className="[&_[role=alert]]:scroll-mt-20 [&_input]:scroll-mt-20 [&_textarea]:scroll-mt-20"
      >
        <EditorBar title={t("editor.title")} isEditing>
          <button
            type="button"
            aria-disabled={isPending}
            onClick={() => !isPending && (isDirty ? setLeave({ path: null }) : onCancel())}
            className={BUTTON_STYLE.secondary}
          >
            {tCommon("dialog.cancel")}
          </button>
          <button type="submit" aria-disabled={isPending} aria-busy={isPending} className={BUTTON_STYLE.primary}>
            {tCommon("dialog.save")}
          </button>
        </EditorBar>
        <Alert tone="error">{alertMessage}</Alert>
        <PageContentProvider value={{ content, isEditing: true }}>{children}</PageContentProvider>
      </form>
      {leave && (
        <ConfirmDialog
          title={t("editor.leaveTitle")}
          text={t("editor.leaveText")}
          confirmLabel={t("editor.leaveConfirm")}
          isDangerous
          onConfirm={async () => undefined}
          onDone={discard}
          onClose={() => setLeave(null)}
        />
      )}
    </FormProvider>
  );
}
