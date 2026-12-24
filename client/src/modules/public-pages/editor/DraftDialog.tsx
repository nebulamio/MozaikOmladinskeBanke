import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { useIsMutating } from "@tanstack/react-query";
import { FormProvider, type DefaultValues, type FieldValues } from "react-hook-form";
import { useTranslation } from "react-i18next";
import type { z } from "zod";
import { queryKeys } from "../../../api/queryKeys";
import { useApiForm } from "../../../components/form/useApiForm";
import { Alert } from "../../../components/ui/Alert";
import { BUTTON_STYLE } from "../../../components/ui/buttonStyles";
import { ConfirmDialog } from "../../../components/ui/ConfirmDialog";
import { Dialog } from "../../../components/ui/Dialog";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { PageEditProvider } from "./PageContentContext";
import { useUnsavedChanges } from "./useUnsavedChanges";

const FIRST_FIELD = "textarea, input:not([type=file], [type=checkbox])";

interface DraftDialogProps<TInput extends FieldValues, TOutput> {
  title: string;
  schema: z.ZodType<TOutput, TInput>;
  defaultValues: DefaultValues<TInput>;
  /** Pitanje prije odustajanja od izmjena. */
  leaveText: string;
  /** Upisuje podatke u stranicu; sama stranica se čuva posebno. */
  onApply: (values: TOutput) => void;
  onClose: () => void;
  children: ReactNode;
}

/** Prozor s dijelom stranice koji se uređuje za sebe. Dok se ne potvrdi, stranica se ne mijenja. */
export function DraftDialog<TInput extends FieldValues, TOutput>(props: DraftDialogProps<TInput, TOutput>) {
  const { title, schema, defaultValues, leaveText, onApply, onClose, children } = props;
  const { t } = useTranslation(I18N_NAMESPACE.PUBLIC_PAGES);
  const { t: tCommon } = useTranslation();
  const formId = useId();
  const content = useRef<HTMLFormElement>(null);
  const [isLeaving, setIsLeaving] = useState(false);
  const { form, submit, alertMessage } = useApiForm({
    schema,
    defaultValues,
    onSubmit: async (values) => onApply(values),
  });
  const { isDirty } = form.formState;
  // Slika koja se još šalje ne bi ušla u podatke.
  const isUploading = useIsMutating({ mutationKey: queryKeys.publicPages.uploadImage }) > 0;
  const leave = () => (isDirty ? setIsLeaving(true) : onClose());
  useUnsavedChanges(isDirty, () => setIsLeaving(true));

  useEffect(() => {
    content.current?.querySelector<HTMLElement>(FIRST_FIELD)?.focus();
  }, []);

  // U `body`, jer je ovo forma za sebe, a forma ne smije stajati u formi stranice.
  return createPortal(
    <Dialog
      title={title}
      layout="panel"
      onClose={leave}
      footer={
        <>
          <button type="button" onClick={leave} className={BUTTON_STYLE.secondary}>
            {tCommon("dialog.cancel")}
          </button>
          <button type="submit" form={formId} aria-disabled={isUploading} aria-busy={isUploading} className={BUTTON_STYLE.primary}>
            {t("zone.apply")}
          </button>
        </>
      }
    >
      <FormProvider {...form}>
        <form
          ref={content}
          id={formId}
          noValidate
          onSubmit={(event) => {
            // React događaj ide i kroz portal, pa bi sačuvao cijelu stranicu.
            event.stopPropagation();
            if (isUploading) return event.preventDefault();
            void submit(event);
          }}
        >
          <Alert tone="error">{alertMessage}</Alert>
          <PageEditProvider>{children}</PageEditProvider>
        </form>
      </FormProvider>
      {isLeaving && (
        <ConfirmDialog
          title={t("editor.leaveTitle")}
          text={leaveText}
          confirmLabel={t("editor.leaveConfirm")}
          isDangerous
          onConfirm={async () => undefined}
          onDone={onClose}
          onClose={() => setIsLeaving(false)}
        />
      )}
    </Dialog>,
    document.body,
  );
}
