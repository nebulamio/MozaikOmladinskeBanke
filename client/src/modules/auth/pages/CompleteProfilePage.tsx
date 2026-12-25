import { useMutation } from "@tanstack/react-query";
import { FormProvider, type DefaultValues } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { Redirect, useLocation } from "wouter";
import type { z } from "zod";
import type { CurrentUser } from "@shared/api/authContract";
import { ErrorKey } from "@shared/constants/errorKeys.const";
import { completeProfileSchema, type CompleteProfileInput } from "@shared/validation/auth.schema";
import { hasErrorKey } from "../../../api/apiError";
import { SubmitButton } from "../../../components/form/SubmitButton";
import { useApiForm } from "../../../components/form/useApiForm";
import { Alert } from "../../../components/ui/Alert";
import { PageCard } from "../../../components/ui/PageCard";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { completeProfile } from "../auth.api";
import { PersonalFields } from "../components/PersonalFields";
import { PersonNameFields } from "../components/PersonNameFields";
import { TermsField } from "../components/TermsField";
import { FORM_SECTION_STYLE } from "../formStyles";
import { useCurrentUser, useSetCurrentUser } from "../useCurrentUser";
import { useReturnAfterSignIn } from "../useReturnAfterSignIn";

type CompleteProfileFormInput = z.input<typeof completeProfileSchema>;

/** Jedini ekran računa bez ličnih podataka; ko ih ima, ovdje nema šta raditi. */
export function CompleteProfilePage() {
  const { data: user, refetch } = useCurrentUser();
  const { destination } = useReturnAfterSignIn();
  if (!user) return null;
  if (!user.mustCompleteProfile) return <Redirect to={destination} replace />;
  return <CompleteProfileForm user={user} refetch={refetch} />;
}

function CompleteProfileForm({ user, refetch }: { user: CurrentUser; refetch: () => Promise<unknown> }) {
  const { t } = useTranslation(I18N_NAMESPACE.AUTH);
  const [, navigate] = useLocation();
  const { destination } = useReturnAfterSignIn();
  const setCurrentUser = useSetCurrentUser();
  // Kroz `useMutation`, da istekla sesija odmah osvježi prijavu.
  const { mutateAsync } = useMutation({ mutationFn: completeProfile });
  const defaultValues: DefaultValues<CompleteProfileFormInput> = {
    firstName: user.firstName,
    lastName: user.lastName,
    phone: "",
    city: "",
    birthDate: "",
    gender: undefined,
    socialCategories: [],
    termsAccepted: undefined,
  };
  const { form, submit, errorOf, isPending, alertMessage } = useApiForm<CompleteProfileFormInput, CompleteProfileInput>({
    schema: completeProfileSchema,
    defaultValues,
    onSubmit: async (values) => {
      try {
        await setCurrentUser(await mutateAsync(values));
      } catch (error) {
        // Dopunjeno u drugoj kartici: novo stanje samo vodi dalje.
        if (!hasErrorKey(error, ErrorKey.AUTH.PROFILE_ALREADY_COMPLETE)) throw error;
        await refetch();
        return;
      }
      navigate(destination, { replace: true });
    },
  });

  // Redoslijed registracije određuje na koje neispravno polje ide fokus.
  const firstName = form.register("firstName");
  const lastName = form.register("lastName");

  return (
    <PageCard title={t("completeProfile.title")} width="page">
      <Alert tone="error">{alertMessage}</Alert>
      <FormProvider {...form}>
        <form noValidate onSubmit={submit}>
          <div className={FORM_SECTION_STYLE}>
            <PersonNameFields firstName={firstName} lastName={lastName} errorOf={errorOf} />
            <PersonalFields errorOf={errorOf} />
          </div>
          <TermsField error={errorOf("termsAccepted")} />
          <SubmitButton isPending={isPending}>{t("completeProfile.submit")}</SubmitButton>
        </form>
      </FormProvider>
    </PageCard>
  );
}
