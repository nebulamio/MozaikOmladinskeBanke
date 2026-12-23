import type { UseFormRegisterReturn } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { Field } from "../../../components/form/Field";
import { PasswordInput } from "../../../components/form/PasswordInput";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { PasswordRules } from "./PasswordRules";

interface NewPasswordFieldsProps {
  label: string;
  /** Trenutni unos, za oznake pravila. */
  password: string;
  passwordRegistration: UseFormRegisterReturn;
  passwordError?: string;
  confirmationRegistration: UseFormRegisterReturn;
  confirmationError?: string;
}

/** Nova lozinka s pravilima i njena potvrda; isto u registraciji i na ekranu nove lozinke. */
export function NewPasswordFields(props: NewPasswordFieldsProps) {
  const { label, password, passwordRegistration, passwordError, confirmationRegistration, confirmationError } = props;
  const { t } = useTranslation(I18N_NAMESPACE.AUTH);

  return (
    <>
      <Field label={label} error={passwordError} description={<PasswordRules password={password} />}>
        {(field) => <PasswordInput {...field} autoComplete="new-password" {...passwordRegistration} />}
      </Field>
      <Field label={t("field.passwordConfirmation")} error={confirmationError}>
        {(field) => <PasswordInput {...field} autoComplete="new-password" {...confirmationRegistration} />}
      </Field>
    </>
  );
}
