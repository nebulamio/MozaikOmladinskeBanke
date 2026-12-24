import { useMutation } from "@tanstack/react-query";
import { useWatch } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { SCREEN } from "@shared/access/catalog";
import { ErrorKey } from "@shared/constants/errorKeys.const";
import { createUserSchema, type CreateUserInput } from "@shared/validation/user.schema";
import { Field } from "../../../components/form/Field";
import { FormDialog } from "../../../components/form/FormDialog";
import { PasswordInput } from "../../../components/form/PasswordInput";
import { useApiForm } from "../../../components/form/useApiForm";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { fullName } from "../../access/fullName";
import { useScreenTexts } from "../../access/useScreenTexts";
import { PasswordRules } from "../../auth/components/PasswordRules";
import { createUser } from "../users.api";
import { UserNameFields } from "./UserNameFields";

interface CreateUserDialogProps {
  onSaved: (name: string) => void;
  onClose: () => void;
}

/** Račun koji pravi system admin; lozinka je vidljiva na dugme, jer je admin prenosi osobi. */
export function CreateUserDialog({ onSaved, onClose }: CreateUserDialogProps) {
  const { t } = useTranslation(I18N_NAMESPACE.USERS);
  const { title: screenTitle } = useScreenTexts(SCREEN.USERS);
  // Kroz `useMutation`, da istekla sesija i oduzeto pravo odmah osvježe prijavu i spisak prava.
  const { mutateAsync } = useMutation({ mutationFn: createUser });
  const { form, submit, errorOf, isPending, alertMessage } = useApiForm<CreateUserInput, CreateUserInput>({
    schema: createUserSchema,
    defaultValues: { firstName: "", lastName: "", email: "", password: "" },
    onSubmit: async (input) => {
      await mutateAsync(input);
      onSaved(fullName(input));
    },
    fieldByErrorKey: { [ErrorKey.USER.EMAIL_TAKEN]: "email" },
  });
  const password = useWatch({ control: form.control, name: "password" });

  return (
    <FormDialog
      title={t("create.title")}
      eyebrow={screenTitle}
      onSubmit={submit}
      isPending={isPending}
      alertMessage={alertMessage}
      className="grid gap-3.5 sm:grid-cols-2"
      onClose={onClose}
    >
      <UserNameFields
        firstName={{ registration: form.register("firstName"), error: errorOf("firstName") }}
        lastName={{ registration: form.register("lastName"), error: errorOf("lastName") }}
        email={{ registration: form.register("email"), error: errorOf("email") }}
      />
      <Field
        label={t("field.temporaryPassword")}
        error={errorOf("password")}
        className="sm:col-span-2"
        description={
          <>
            <PasswordRules password={password} />
            <p className="mt-1.5 text-hint text-muted">{t("create.passwordNote")}</p>
          </>
        }
      >
        {(field) => <PasswordInput {...field} autoComplete="new-password" {...form.register("password")} />}
      </Field>
    </FormDialog>
  );
}
