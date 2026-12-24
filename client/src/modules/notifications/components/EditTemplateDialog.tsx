import { lazy, Suspense, useEffect, useLayoutEffect, useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Controller } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { SCREEN } from "@shared/access/catalog";
import type { NotificationTemplateListItem } from "@shared/api/notificationContract";
import { NOTIFICATION_ACTION_VARIABLES, NOTIFICATION_SUBJECT_MAX_LENGTH } from "@shared/constants/notification.const";
import { templateTextSchema, type TemplateTextInput } from "@shared/validation/notification.schema";
import { queryKeys } from "../../../api/queryKeys";
import { Field } from "../../../components/form/Field";
import { FormDialog } from "../../../components/form/FormDialog";
import { TextInput } from "../../../components/form/TextInput";
import { useApiForm } from "../../../components/form/useApiForm";
import { BUTTON_STYLE } from "../../../components/ui/buttonStyles";
import { LoadError } from "../../../components/ui/LoadError";
import { LoadingState } from "../../../components/ui/LoadingState";
import { useLeaveGuard } from "../../../components/ui/useLeaveGuard";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { useScreenTexts } from "../../access/useScreenTexts";
import { fetchTemplate, updateTemplate } from "../notifications.api";
import { TemplatePreviewDialog } from "./TemplatePreviewDialog";

// Editor teksta je velik i treba samo ovdje.
const TemplateBodyEditor = lazy(() => import("../editor/TemplateBodyEditor"));

interface EditTemplateDialogProps {
  item: NotificationTemplateListItem;
  onSaved: () => void;
  onClose: () => void;
}

export function EditTemplateDialog({ item, onSaved, onClose }: EditTemplateDialogProps) {
  const { t } = useTranslation(I18N_NAMESPACE.NOTIFICATIONS);
  const { title: screenTitle } = useScreenTexts(SCREEN.NOTIFICATION_TEMPLATES);
  const { data, error, refetch } = useQuery({
    queryKey: queryKeys.notificationTemplates.details(item.id),
    queryFn: () => fetchTemplate(item.id),
    // Uređivanje uvijek kreće od zadnjeg sačuvanog teksta, a otvorena forma se ne mijenja sama.
    gcTime: 0,
    staleTime: Infinity,
  });
  const { mutateAsync } = useMutation({
    mutationFn: async (text: TemplateTextInput) => {
      if (data) await updateTemplate(item.id, { ...text, version: data.version });
    },
  });
  const { form, submit, errorOf, isPending, alertMessage } = useApiForm<TemplateTextInput, TemplateTextInput>({
    schema: templateTextSchema(item.action),
    defaultValues: { subject: "", bodyHtml: "" },
    onSubmit: async (text) => {
      await mutateAsync(text);
      onSaved();
    },
  });
  const [previewed, setPreviewed] = useState<TemplateTextInput | null>(null);
  /** Editor sam drži tekst, pa se za svako vraćanje početnog teksta pravi ponovo. */
  const [restoreCount, setRestoreCount] = useState(0);

  const { reset } = form;
  useLayoutEffect(() => {
    if (data) reset({ subject: data.subject, bodyHtml: data.bodyHtml });
  }, [data, reset]);

  const { setHasChanges, leave, question } = useLeaveGuard();
  const { isDirty } = form.formState;
  useEffect(() => setHasChanges(isDirty), [isDirty, setHasChanges]);

  // `handleSubmit`, a ne `trigger`: poslije njega greška nestaje čim se polje ispravi.
  const openPreview = form.handleSubmit((text) => setPreviewed(text));

  function restoreInitial(initial: TemplateTextInput): void {
    const options = { shouldDirty: true, shouldValidate: form.formState.isSubmitted };
    form.setValue("subject", initial.subject, options);
    form.setValue("bodyHtml", initial.bodyHtml, options);
    setRestoreCount((count) => count + 1);
  }

  return (
    <>
      <FormDialog
        title={t(`action.${item.action}`)}
        eyebrow={screenTitle}
        onSubmit={submit}
        isPending={isPending}
        isLoading={!data}
        alertMessage={alertMessage}
        footerNote={
          data && (
            <div className="mr-auto flex flex-wrap gap-2">
              <button type="button" onClick={() => void openPreview()} className={BUTTON_STYLE.secondary}>
                {t("preview.title")}
              </button>
              <button type="button" onClick={() => leave(() => restoreInitial(data.initial))} className={BUTTON_STYLE.secondary}>
                {t("template.restore")}
              </button>
            </div>
          )
        }
        className="grid gap-5"
        onClose={() => leave(onClose)}
      >
        {data ? (
          <>
            <Field label={t("field.subject")} error={errorOf("subject")}>
              {(field) => (
                <TextInput
                  {...field}
                  autoComplete="off"
                  maxLength={NOTIFICATION_SUBJECT_MAX_LENGTH}
                  {...form.register("subject")}
                />
              )}
            </Field>
            <Suspense fallback={<LoadingState />}>
              <Controller
                control={form.control}
                name="bodyHtml"
                render={({ field }) => (
                  <TemplateBodyEditor
                    key={restoreCount}
                    field={field}
                    // Ne iz forme: ona podatke dobije tek poslije prvog crtanja.
                    initialHtml={(restoreCount > 0 ? data.initial : data).bodyHtml}
                    label={t("field.body")}
                    error={errorOf("bodyHtml")}
                    variables={NOTIFICATION_ACTION_VARIABLES[item.action]}
                  />
                )}
              />
            </Suspense>
          </>
        ) : error ? (
          <LoadError error={error} onRetry={() => void refetch()} />
        ) : (
          <LoadingState />
        )}
      </FormDialog>
      {previewed && (
        <TemplatePreviewDialog template={item} loadText={async () => previewed} onClose={() => setPreviewed(null)} />
      )}
      {question}
    </>
  );
}
