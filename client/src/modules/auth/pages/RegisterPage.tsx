import { useWatch } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { Link, useLocation } from "wouter";
import { ErrorKey } from "@shared/constants/errorKeys.const";
import { USER_NAME_MAX_LENGTH } from "@shared/constants/user.const";
import { registerSchema, type RegisterInput } from "@shared/validation/auth.schema";
import { CLIENT_ROUTE } from "../../../app/clientRoutes.const";
import { Field } from "../../../components/form/Field";
import { SubmitButton } from "../../../components/form/SubmitButton";
import { TextInput } from "../../../components/form/TextInput";
import { useApiForm } from "../../../components/form/useApiForm";
import { Alert } from "../../../components/ui/Alert";
import { TEXT_LINK_STYLE } from "../../../components/ui/buttonStyles";
import { PageCard } from "../../../components/ui/PageCard";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { register as registerAccount } from "../auth.api";
import { AuthSwitch } from "../components/AuthSwitch";
import { EmailField } from "../components/EmailField";
import { NewPasswordFields } from "../components/NewPasswordFields";
import { PersonalFields } from "../components/PersonalFields";
import { TermsField } from "../components/TermsField";
import { usePendingVerification } from "../PendingVerificationContext";
import { REGISTER_DEFAULT_VALUES, type RegisterFormInput } from "../registerForm";

const SECTION_STYLE = "grid gap-x-4 gap-y-3.5 sm:grid-cols-2";
const SECTION_TITLE_STYLE = "mb-3 font-heading text-base font-bold";

export function RegisterPage() {
  const { t } = useTranslation(I18N_NAMESPACE.AUTH);
  const [, navigate] = useLocation();
  const { startVerification } = usePendingVerification();
  const { form, submit, errorOf, isPending, alertMessage } = useApiForm<RegisterFormInput, RegisterInput>({
    schema: registerSchema,
    defaultValues: REGISTER_DEFAULT_VALUES,
    onSubmit: async (values) => {
      const { email } = await registerAccount(values);
      startVerification({ email, password: values.password, codeSentAt: Date.now() });
      navigate(CLIENT_ROUTE.VERIFY_EMAIL);
    },
    fieldByErrorKey: { [ErrorKey.AUTH.EMAIL_TAKEN]: "email", [ErrorKey.AUTH.EMAIL_DOMAIN_BLOCKED]: "email" },
  });

  // Redoslijed registracije određuje na koje neispravno polje ide fokus.
  const firstName = form.register("firstName");
  const lastName = form.register("lastName");
  const email = form.register("email");
  const password = useWatch({ control: form.control, name: "password" });

  return (
    <PageCard title={t("register.title")} width="page" top={<AuthSwitch current={CLIENT_ROUTE.REGISTER} />}>
      <Alert tone="error">{alertMessage}</Alert>
      <form noValidate onSubmit={submit}>
        <fieldset className="min-w-0">
          <legend className={SECTION_TITLE_STYLE}>{t("register.credentials")}</legend>
          <div className={SECTION_STYLE}>
            <Field label={t("field.firstName")} error={errorOf("firstName")}>
              {(field) => (
                <TextInput
                  {...field}
                  autoComplete="given-name"
                  maxLength={USER_NAME_MAX_LENGTH}
                  {...firstName}
                />
              )}
            </Field>
            <Field label={t("field.lastName")} error={errorOf("lastName")}>
              {(field) => (
                <TextInput
                  {...field}
                  autoComplete="family-name"
                  maxLength={USER_NAME_MAX_LENGTH}
                  {...lastName}
                />
              )}
            </Field>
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
          <div className={SECTION_STYLE}>
            <PersonalFields form={form} errorOf={errorOf} />
          </div>
        </fieldset>
        <TermsField register={form.register} error={errorOf("termsAccepted")} />
        <SubmitButton isPending={isPending}>{t("register.submit")}</SubmitButton>
      </form>
      <p className="mt-2 text-center text-muted">
        {t("register.hasAccount")}{" "}
        <Link href={CLIENT_ROUTE.SIGN_IN} className={TEXT_LINK_STYLE}>
          {t("register.signIn")}
        </Link>
      </p>
    </PageCard>
  );
}
