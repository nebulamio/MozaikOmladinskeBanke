import type { ReactNode } from "react";
import { useWatch } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { SCREEN, TEAM_ROLE_CATALOG, visibleScreens } from "@shared/access/catalog";
import { PACKAGE_NAME_MAX_LENGTH } from "@shared/constants/package.const";
import { Field } from "../../../components/form/Field";
import { FormDialog } from "../../../components/form/FormDialog";
import { INPUT_STYLE } from "../../../components/form/inputStyles";
import { TextInput } from "../../../components/form/TextInput";
import { Alert } from "../../../components/ui/Alert";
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
  /** Paket uloge u timu: nude se samo akcije koje važe po banci i godini. */
  isTeamRole?: boolean;
  /** Sadržaj između naziva i akcija. */
  children?: ReactNode;
  onClose: () => void;
}

export function PackageFormDialog(props: PackageFormDialogProps) {
  const { title, packageForm, isNameReadOnly = false, isTeamRole = false, nameNote, isLoading, fallback, children, onClose } = props;
  const { t: tAccess } = useTranslation(I18N_NAMESPACE.ACCESS);
  const { t } = useTranslation(I18N_NAMESPACE.PACKAGES);
  const { title: screenTitle } = useScreenTexts(SCREEN.PACKAGES);
  const { form, submit, errorOf, isPending, alertMessage } = packageForm;
  const actions = useWatch({ control: form.control, name: "actions" });

  return (
    <FormDialog
      title={title}
      eyebrow={screenTitle}
      onSubmit={submit}
      isPending={isPending}
      isLoading={isLoading}
      alertMessage={alertMessage}
      footerNote={
        !isLoading && (
          <p className="mr-auto text-hint text-muted">
            {t("form.summary", { screens: visibleScreens(actions).length, actions: actions.length })}
          </p>
        )
      }
      className="grid gap-5"
      onClose={onClose}
    >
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
          <ActionPicker
            selected={actions}
            onChange={(changed) => form.setValue("actions", changed)}
            catalog={isTeamRole ? TEAM_ROLE_CATALOG : undefined}
            emptyText={isTeamRole ? tAccess("picker.roleEmpty") : undefined}
          />
        </div>
      )}
    </FormDialog>
  );
}
