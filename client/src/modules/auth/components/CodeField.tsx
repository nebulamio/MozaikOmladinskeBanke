import type { ControllerRenderProps } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { AUTH_CODE_LENGTH, type TypedCodePurpose } from "@shared/constants/authCode.const";
import { CodeInput } from "../../../components/form/CodeInput";
import { FieldGroup } from "../../../components/form/FieldGroup";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";

interface CodeFieldProps {
  purpose: TypedCodePurpose;
  field: Pick<ControllerRenderProps, "ref" | "onChange"> & { value: string };
  error?: string;
}

export function CodeField({ purpose, field, error }: CodeFieldProps) {
  const { t } = useTranslation(I18N_NAMESPACE.AUTH);
  return (
    <FieldGroup label={t("field.code")} error={error}>
      {(control) => (
        <CodeInput
          ref={field.ref}
          length={AUTH_CODE_LENGTH[purpose]}
          value={field.value}
          onChange={field.onChange}
          control={control}
        />
      )}
    </FieldGroup>
  );
}
