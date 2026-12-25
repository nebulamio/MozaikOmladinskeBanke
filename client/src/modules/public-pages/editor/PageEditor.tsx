import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { FormProvider, type DefaultValues, type FieldValues } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { useLocation } from "wouter";
import type { z } from "zod";
import { ErrorKey } from "@shared/constants/errorKeys.const";
import type { PageDefaults } from "@shared/pages/pageTitle";
import type { PageSeo } from "@shared/validation/pageSeo.schema";
import { hasErrorKey } from "../../../api/apiError";
import { useIsImageUploading } from "../../images/useImageUpload";
import { useApiForm } from "../../../components/form/useApiForm";
import { Alert } from "../../../components/ui/Alert";
import { BUTTON_STYLE } from "../../../components/ui/buttonStyles";
import { ConfirmDialog } from "../../../components/ui/ConfirmDialog";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { EditorBar } from "./EditorBar";
import { SeoButton } from "./SeoButton";
import { INVALID_BLOCK_SELECTOR } from "./editorStyles";
import { PageEditProvider } from "./PageContentContext";
import { useUnsavedChanges } from "../../../components/ui/useUnsavedChanges";

interface PageEditorProps<TInput extends FieldValues, TContent extends FieldValues & { seo: PageSeo }> {
  /** Ista shema iz `shared/` kojom server provjerava sadržaj. */
  schema: z.ZodType<TContent, TInput>;
  /** Sadržaj od kojeg uređivanje kreće. */
  content: DefaultValues<TInput>;
  /** Naslov i opis koji važe dok se u SEO podatke ne upišu drugi; računaju se iz sadržaja koji je u tom trenutku u formi. */
  getSeoDefaults: (content: TContent) => PageDefaults;
  save: (content: TContent) => Promise<void>;
  /** Učitava sačuvan sadržaj. */
  reload: () => Promise<void>;
  onSaved: () => void;
  onCancel: () => void;
  children: ReactNode;
}

/** Uređivanje stranice na mjestu; stoji u DOM-u samo dok uređivanje traje. */
export function PageEditor<TInput extends FieldValues, TContent extends FieldValues & { seo: PageSeo }>(
  props: PageEditorProps<TInput, TContent>,
) {
  const { schema, content, getSeoDefaults, save, reload, onSaved, onCancel, children } = props;
  const { t } = useTranslation(I18N_NAMESPACE.PUBLIC_PAGES);
  const { t: tCommon } = useTranslation();
  const [, navigate] = useLocation();
  /** Šta uraditi ako osoba potvrdi odustajanje. */
  const [leave, setLeave] = useState<{ path: string | null } | null>(null);

  const { form, submit, isPending, alertMessage } = useApiForm({
    schema,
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
  const { isDirty, submitCount } = form.formState;

  // Dugme „Uredi stranicu“ nestaje, pa fokus prelazi na početak uređivanja.
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus({ preventScroll: true }), []);

  // Greške bloka su u njegovom prozoru, pa forma sama nema polje na koje bi dovela fokus.
  const page = useRef<HTMLFormElement>(null);
  const formId = useId();
  useEffect(() => {
    if (document.activeElement?.matches("[aria-invalid=true]")) return;
    page.current?.querySelector<HTMLElement>(INVALID_BLOCK_SELECTOR)?.focus();
  }, [submitCount]);

  // Slika koja se još šalje ne bi ušla u sačuvanu stranicu.
  const isUploading = useIsImageUploading();
  const isBusy = isPending || isUploading;
  useUnsavedChanges(isDirty, (path) => setLeave({ path }));

  function discard(): void {
    onCancel();
    if (leave?.path) navigate(leave.path);
  }

  return (
    <FormProvider {...form}>
      <form
        ref={page}
        id={formId}
        onSubmit={(event) => (isUploading ? event.preventDefault() : void submit(event))}
        noValidate
        aria-label={t("editor.title")}
        // Zaglavlje i dugmad na dnu ne smiju prekriti polje ni poruku do koje se skrola, ni kraj stranice.
        className="pb-18 [&_:is(input,textarea,select,button,a,label,[role=alert],[contenteditable])]:scroll-mt-24 [&_:is(input,textarea,select,button,a,label,[role=alert],[contenteditable])]:scroll-mb-36"
      >
        {/* U uređivanju su naslovi stranice polja, pa je ovo jedini naslov. */}
        <h1 ref={heading} tabIndex={-1} className="sr-only">
          {t("editor.title")}
        </h1>
        <EditorBar label={t("editor.title")}>
          <SeoButton getDefaults={getSeoDefaults} />
          <button
            type="button"
            aria-disabled={isPending}
            onClick={() => !isPending && (isDirty ? setLeave({ path: null }) : onCancel())}
            className={BUTTON_STYLE.secondary}
          >
            {tCommon("dialog.cancel")}
          </button>
          <button type="submit" form={formId} aria-disabled={isBusy} aria-busy={isBusy} className={BUTTON_STYLE.accent}>
            {tCommon("dialog.save")}
          </button>
        </EditorBar>
        <Alert tone="error">{alertMessage}</Alert>
        <PageEditProvider>{children}</PageEditProvider>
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
