import { useEffect, useId, useRef, type FormEvent, type ReactNode } from "react";
import { useWatch } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { SCREEN, visibleScreens } from "@shared/access/catalog";
import { PACKAGE_NAME_MAX_LENGTH } from "@shared/constants/package.const";
import { Field } from "../../../components/form/Field";
import { INPUT_STYLE } from "../../../components/form/inputStyles";
import { TextInput } from "../../../components/form/TextInput";
import { Alert } from "../../../components/ui/Alert";
import { BUTTON_STYLE } from "../../../components/ui/buttonStyles";
import { Dialog } from "../../../components/ui/Dialog";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { ActionPicker } from "../../access/ActionPicker";
import { useScreenTexts } from "../../access/useScreenTexts";
import type { PackageForm } from "../usePackageForm";

interface PackageFormDialogProps {
  title: string;
  packageForm: PackageForm;
  isNameReadOnly?: boolean;
  /** Zašto se naziv ne mijenja. */
  nameNote?: ReactNode;
  /** Akcije se još učitavaju; do tada se forma ne može poslati. */
  isLoading: boolean;
  /** Stoji umjesto izbora akcija dok ih nema. */
  fallback: ReactNode;
  /** Sadržaj između naziva i akcija. */
  children?: ReactNode;
  onClose: () => void;
}

export function PackageFormDialog(props: PackageFormDialogProps) {
  const { title, packageForm, isNameReadOnly = false, nameNote, isLoading, fallback, children, onClose } = props;
  const { t } = useTranslation(I18N_NAMESPACE.PACKAGES);
  const { t: tCommon } = useTranslation();
  const { title: screenTitle } = useScreenTexts(SCREEN.PACKAGES);
  const formId = useId();
  const { form, submit, errorOf, isPending, alertMessage } = packageForm;
  const actions = useWatch({ control: form.control, name: "actions" });

  // Dugme je u podnožju, pa poruka na vrhu skrolanog dijaloga inače ostane van vidika.
  const alertBox = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (alertMessage) alertBox.current?.scrollIntoView({ block: "nearest" });
  }, [alertMessage]);

  function submitWhenLoaded(event: FormEvent): void {
    if (isLoading) return event.preventDefault();
    void submit(event);
  }

  return (
    <Dialog
      title={title}
      eyebrow={screenTitle}
      layout="panel"
      onClose={onClose}
      footer={
        <>
          {!isLoading && (
            <p className="mr-auto text-hint text-muted">
              {t("form.summary", { screens: visibleScreens(actions).length, actions: actions.length })}
            </p>
          )}
          <button type="button" onClick={onClose} className={BUTTON_STYLE.secondary}>
            {tCommon("dialog.cancel")}
          </button>
          <button
            type="submit"
            form={formId}
            aria-disabled={isPending || isLoading}
            aria-busy={isPending}
            className={BUTTON_STYLE.primary}
          >
            {tCommon("dialog.save")}
          </button>
        </>
      }
    >
      <div ref={alertBox}>
        <Alert tone="error">{alertMessage}</Alert>
      </div>
      <form id={formId} noValidate onSubmit={submitWhenLoaded} className="grid gap-5">
        <Field
          label={t("form.name")}
          error={errorOf("name")}
          description={nameNote && <p className="text-hint text-muted">{nameNote}</p>}
        >
          {(field) => (
            <TextInput
              {...field}
              autoComplete="off"
              maxLength={PACKAGE_NAME_MAX_LENGTH}
              readOnly={isNameReadOnly}
              className={`${INPUT_STYLE} read-only:bg-soft`}
              {...form.register("name")}
            />
          )}
        </Field>
        {children}
        {isLoading ? (
          fallback
        ) : (
          <div>
            <Alert tone="error">{errorOf("actions")}</Alert>
            <ActionPicker selected={actions} onChange={(changed) => form.setValue("actions", changed)} />
          </div>
        )}
      </form>
    </Dialog>
  );
}
