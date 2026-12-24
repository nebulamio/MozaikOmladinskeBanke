import type { UseFormRegisterReturn } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { USER_NAME_MAX_LENGTH } from "@shared/constants/user.const";
import { Field } from "../../../components/form/Field";
import { TextInput } from "../../../components/form/TextInput";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";

interface PersonNameFieldsProps {
  firstName: UseFormRegisterReturn;
  lastName: UseFormRegisterReturn;
  errorOf: (name: "firstName" | "lastName") => string | undefined;
}

/** Ime i prezime u registraciji i u dopuni podataka. */
export function PersonNameFields({ firstName, lastName, errorOf }: PersonNameFieldsProps) {
  const { t } = useTranslation(I18N_NAMESPACE.AUTH);
  return (
    <>
      <Field label={t("field.firstName")} error={errorOf("firstName")}>
        {(field) => <TextInput {...field} autoComplete="given-name" maxLength={USER_NAME_MAX_LENGTH} {...firstName} />}
      </Field>
      <Field label={t("field.lastName")} error={errorOf("lastName")}>
        {(field) => <TextInput {...field} autoComplete="family-name" maxLength={USER_NAME_MAX_LENGTH} {...lastName} />}
      </Field>
    </>
  );
}
