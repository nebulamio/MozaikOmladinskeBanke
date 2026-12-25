import { useState } from "react";
import { FormProvider } from "react-hook-form";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { useLocation } from "wouter";
import type { OwnProfile } from "@shared/api/accountContract";
import { updateProfileSchema, type UpdateProfileInput } from "@shared/validation/account.schema";
import { queryKeys } from "../../../api/queryKeys";
import { Field } from "../../../components/form/Field";
import { FieldError } from "../../../components/form/FieldLabel";
import { SubmitButton } from "../../../components/form/SubmitButton";
import { INPUT_STYLE } from "../../../components/form/inputStyles";
import { TextInput } from "../../../components/form/TextInput";
import { useApiForm } from "../../../components/form/useApiForm";
import { Alert } from "../../../components/ui/Alert";
import { ConfirmDialog } from "../../../components/ui/ConfirmDialog";
import { useUnsavedChanges } from "../../../components/ui/useUnsavedChanges";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { PersonalDataFields } from "../../auth/components/PersonalDataFields";
import { PersonNameFields } from "../../auth/components/PersonNameFields";
import { updateOwnProfile } from "../account.api";
import type { ProfileFormInput } from "../profileForm";

const LOCKED_INPUT_STYLE = `${INPUT_STYLE} read-only:bg-soft read-only:text-muted`;

export function ProfileForm({ profile }: { profile: OwnProfile }) {
  const { t } = useTranslation(I18N_NAMESPACE.ACCOUNT);
  const { t: tAuth } = useTranslation(I18N_NAMESPACE.AUTH);
  const { t: tCommon } = useTranslation();
  const [, navigate] = useLocation();
  const queryClient = useQueryClient();
  const [isSaved, setIsSaved] = useState(false);
  const { email, ...values } = profile;
  // Kroz `useMutation`, da istekla sesija odmah osvježi prijavu.
  const { mutateAsync } = useMutation({ mutationFn: updateOwnProfile });
  const { form, submit, errorOf, isPending, alertMessage } = useApiForm<ProfileFormInput, UpdateProfileInput>({
    schema: updateProfileSchema,
    defaultValues: values,
    onSubmit: async (input) => {
      setIsSaved(false);
      await mutateAsync(input);
      // Polja preuzimaju sačuvan oblik (npr. sređen broj telefona), a forma više nema nesačuvanih izmjena.
      form.reset(input);
      setIsSaved(true);
      // Ime je i u headeru.
      await Promise.all(
        [queryKeys.account.profile, queryKeys.auth.currentUser].map((queryKey) =>
          queryClient.invalidateQueries({ queryKey }),
        ),
      );
    },
  });

  const [leavePath, setLeavePath] = useState<string | null>(null);
  useUnsavedChanges(form.formState.isDirty, setLeavePath);

  // Redoslijed registracije određuje na koje neispravno polje ide fokus.
  const firstName = form.register("firstName");
  const lastName = form.register("lastName");

  return (
    <>
      <form noValidate onSubmit={submit}>
        <Alert tone="error">{alertMessage}</Alert>
        <div className="grid gap-x-4 gap-y-3.5 sm:grid-cols-2">
          <PersonNameFields firstName={firstName} lastName={lastName} errorOf={errorOf} />
          <Field
            label={tAuth("field.email")}
            isRequired={false}
            description={<p className="text-hint text-muted">{t("profileForm.emailLocked")}</p>}
            className="sm:col-span-2"
          >
            {(field) => (
              <TextInput {...field} type="email" value={email} readOnly aria-required={undefined} className={LOCKED_INPUT_STYLE} />
            )}
          </Field>
          {profile.personal && (
            <FormProvider {...form}>
              <PersonalDataFields errorOf={errorOf} isOwnData />
            </FormProvider>
          )}
        </div>
        {/* Server grešku ličnih podataka vraća pod jednim ključem, bez imena polja. */}
        <FieldError message={errorOf("personal")} />
        <SubmitButton isPending={isPending}>{t("profileForm.submit")}</SubmitButton>
        {/* Uz dugme, da se vidi i na uskom ekranu; nestaje s prvom novom izmjenom. */}
        <div className="mt-3">
          <Alert tone="success">{isSaved && !form.formState.isDirty && !alertMessage && t("profileForm.saved")}</Alert>
        </div>
      </form>
      {leavePath !== null && (
        <ConfirmDialog
          title={tCommon("dialog.leaveTitle")}
          text={tCommon("dialog.leaveText")}
          confirmLabel={tCommon("dialog.leaveConfirm")}
          isDangerous
          onConfirm={async () => undefined}
          onDone={() => navigate(leavePath)}
          onClose={() => setLeavePath(null)}
        />
      )}
    </>
  );
}
