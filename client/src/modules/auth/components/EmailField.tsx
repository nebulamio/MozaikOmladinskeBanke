import type { UseFormRegisterReturn } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { EMAIL_MAX_LENGTH } from "@shared/constants/user.const";
import { Field } from "../../../components/form/Field";
import { TextInput } from "../../../components/form/TextInput";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";

interface EmailFieldProps {
  registration: UseFormRegisterReturn;
  error?: string;
  className?: string;
}

export function EmailField({ registration, error, className }: EmailFieldProps) {
  const { t } = useTranslation(I18N_NAMESPACE.AUTH);
  return (
    <Field label={t("field.email")} error={error} className={className}>
      {(field) => (
        <TextInput
          {...field}
          type="email"
          autoComplete="email"
          autoCapitalize="none"
          maxLength={EMAIL_MAX_LENGTH}
          {...registration}
        />
      )}
    </Field>
  );
}
