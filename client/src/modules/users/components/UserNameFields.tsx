import type { UseFormRegisterReturn } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { USER_NAME_MAX_LENGTH } from "@shared/constants/user.const";
import { Field } from "../../../components/form/Field";
import { TextInput } from "../../../components/form/TextInput";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { EmailField } from "../../auth/components/EmailField";

interface NameField {
  registration: UseFormRegisterReturn;
  error?: string;
}

interface UserNameFieldsProps {
  firstName: NameField;
  lastName: NameField;
  email: NameField;
}

/** Ime, prezime i email: isto u formi za novi račun i za izmjenu. */
export function UserNameFields({ firstName, lastName, email }: UserNameFieldsProps) {
  const { t } = useTranslation(I18N_NAMESPACE.USERS);
  return (
    <>
      <Field label={t("field.firstName")} error={firstName.error}>
        {(field) => <TextInput {...field} autoComplete="off" maxLength={USER_NAME_MAX_LENGTH} {...firstName.registration} />}
      </Field>
      <Field label={t("field.lastName")} error={lastName.error}>
        {(field) => <TextInput {...field} autoComplete="off" maxLength={USER_NAME_MAX_LENGTH} {...lastName.registration} />}
      </Field>
      <EmailField registration={email.registration} error={email.error} autoComplete="off" className="sm:col-span-2" />
    </>
  );
}
