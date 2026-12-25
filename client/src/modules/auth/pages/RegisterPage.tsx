import { FormProvider, useWatch } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { Link, useLocation } from "wouter";
import { ErrorKey } from "@shared/constants/errorKeys.const";
import { registerSchema, type RegisterInput } from "@shared/validation/auth.schema";
import { CLIENT_ROUTE } from "../../../app/clientRoutes.const";
import { SubmitButton } from "../../../components/form/SubmitButton";
import { useApiForm } from "../../../components/form/useApiForm";
import { Alert } from "../../../components/ui/Alert";
import { TEXT_LINK_STYLE } from "../../../components/ui/buttonStyles";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { register as registerAccount } from "../auth.api";
import { AuthPage } from "../components/AuthPage";
import { AuthSwitch } from "../components/AuthSwitch";
import { EmailField } from "../components/EmailField";
import { NewPasswordFields } from "../components/NewPasswordFields";
import { PersonalFields } from "../components/PersonalFields";
import { PersonNameFields } from "../components/PersonNameFields";
import { TermsField } from "../components/TermsField";
import { usePendingVerification } from "../PendingVerificationContext";
import { FORM_SECTION_STYLE } from "../formStyles";
import { REGISTER_DEFAULT_VALUES, type RegisterFormInput } from "../registerForm";
import { useReturnAfterSignIn } from "../useReturnAfterSignIn";

const SECTION_TITLE_STYLE = "mb-3 font-heading text-base font-bold";

export function RegisterPage() {
  const { t } = useTranslation(I18N_NAMESPACE.AUTH);
  const [, navigate] = useLocation();
  const { keepReturn } = useReturnAfterSignIn();
  const { startVerification } = usePendingVerification();
  const { form, submit, errorOf, isPending, alertMessage } = useApiForm<RegisterFormInput, RegisterInput>({
    schema: registerSchema,
    defaultValues: REGISTER_DEFAULT_VALUES,
    onSubmit: async (values) => {
      const { email } = await registerAccount(values);
      startVerification({ email, password: values.password, codeSentAt: Date.now() });
      navigate(keepReturn(CLIENT_ROUTE.VERIFY_EMAIL));
    },
    fieldByErrorKey: { [ErrorKey.AUTH.EMAIL_TAKEN]: "email", [ErrorKey.AUTH.EMAIL_DOMAIN_BLOCKED]: "email" },
  });

  // Redoslijed registracije određuje na koje neispravno polje ide fokus.
  const firstName = form.register("firstName");
  const lastName = form.register("lastName");
  const email = form.register("email");
  const password = useWatch({ control: form.control, name: "password" });

  return (
    <AuthPage title={t("register.title")} width="page" top={<AuthSwitch current={CLIENT_ROUTE.REGISTER} />}>
      <Alert tone="error">{alertMessage}</Alert>
      <FormProvider {...form}>
        <form noValidate onSubmit={submit}>
          <fieldset className="min-w-0">
            <legend className={SECTION_TITLE_STYLE}>{t("register.credentials")}</legend>
            <div className={FORM_SECTION_STYLE}>
              <PersonNameFields firstName={firstName} lastName={lastName} errorOf={errorOf} />
              <EmailField registration={email} error={errorOf("email")} className="sm:col-span-2" />
              <NewPasswordFields
                label={t("field.password")}
                password={password}
                passwordRegistration={form.register("password", { deps: ["passwordConfirmation"] })}
                passwordError={errorOf("password")}
                confirmationRegistration={form.register("passwordConfirmation")}
                confirmationError={errorOf("passwordConfirmation")}
              />
            </div>
          </fieldset>
          <fieldset className="mt-6 min-w-0">
            <legend className={SECTION_TITLE_STYLE}>{t("register.about")}</legend>
            <div className={FORM_SECTION_STYLE}>
              <PersonalFields errorOf={errorOf} />
            </div>
          </fieldset>
          <TermsField error={errorOf("termsAccepted")} />
          <SubmitButton isPending={isPending}>{t("register.submit")}</SubmitButton>
        </form>
      </FormProvider>
      <p className="mt-2 text-muted">
        {t("register.hasAccount")}{" "}
        <Link href={keepReturn(CLIENT_ROUTE.SIGN_IN)} className={TEXT_LINK_STYLE}>
          {t("register.signIn")}
        </Link>
      </p>
    </AuthPage>
  );
}
