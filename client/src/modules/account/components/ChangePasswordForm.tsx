import { useState } from "react";
import { useWatch } from "react-hook-form";
import { useMutation } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { ErrorKey } from "@shared/constants/errorKeys.const";
import { changePasswordSchema, type ChangePasswordInput } from "@shared/validation/account.schema";
import { Field } from "../../../components/form/Field";
import { PasswordInput } from "../../../components/form/PasswordInput";
import { SubmitButton } from "../../../components/form/SubmitButton";
import { useApiForm } from "../../../components/form/useApiForm";
import { Alert } from "../../../components/ui/Alert";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { NewPasswordFields } from "../../auth/components/NewPasswordFields";
import { changePassword } from "../account.api";

const EMPTY_VALUES: ChangePasswordInput = { currentPassword: "", password: "", passwordConfirmation: "" };

export function ChangePasswordForm() {
  const { t } = useTranslation(I18N_NAMESPACE.ACCOUNT);
  const { t: tAuth } = useTranslation(I18N_NAMESPACE.AUTH);
  const [isChanged, setIsChanged] = useState(false);
  // Kroz `useMutation`, da istekla sesija odmah osvježi prijavu.
  const { mutateAsync } = useMutation({ mutationFn: changePassword });
  const { form, submit, errorOf, isPending, alertMessage } = useApiForm<ChangePasswordInput, ChangePasswordInput>({
    schema: changePasswordSchema,
    defaultValues: EMPTY_VALUES,
    onSubmit: async (input) => {
      setIsChanged(false);
      await mutateAsync(input);
      form.reset(EMPTY_VALUES);
      setIsChanged(true);
    },
    fieldByErrorKey: { [ErrorKey.ACCOUNT.PASSWORD_INCORRECT]: "currentPassword" },
  });
  // Redoslijed registracije određuje na koje neispravno polje ide fokus.
  const currentPassword = form.register("currentPassword");
  const password = useWatch({ control: form.control, name: "password" });

  return (
    <form noValidate onSubmit={submit} className="max-w-form">
      <Alert tone="error">{alertMessage}</Alert>
      <div className="grid gap-3.5">
        <Field label={t("password.current")} error={errorOf("currentPassword")}>
          {(field) => <PasswordInput {...field} autoComplete="current-password" {...currentPassword} />}
        </Field>
        <NewPasswordFields
          label={tAuth("field.newPassword")}
          password={password}
          passwordRegistration={form.register("password", { deps: ["passwordConfirmation"] })}
          passwordError={errorOf("password")}
          confirmationRegistration={form.register("passwordConfirmation")}
          confirmationError={errorOf("passwordConfirmation")}
        />
      </div>
      <SubmitButton isPending={isPending}>{t("password.submit")}</SubmitButton>
      {/* Uz dugme, da se vidi i na uskom ekranu; nestaje s prvim novim unosom. */}
      <div className="mt-3">
        <Alert tone="success">{isChanged && !form.formState.isDirty && !alertMessage && t("password.changed")}</Alert>
      </div>
    </form>
  );
}
