import { useId, type ReactNode } from "react";
import type { UseFormRegister } from "react-hook-form";
import { Trans, useTranslation } from "react-i18next";
import { CLIENT_ROUTE } from "../../../app/clientRoutes.const";
import { FieldError, RequiredLabel } from "../../../components/form/FieldLabel";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import type { RegisterFormInput } from "../registerForm";

/** Otvara se u novoj kartici, da se ne izgubi popunjena forma. */
function LegalLink({ href, children }: { href: string; children?: ReactNode }) {
  const { t } = useTranslation();
  return (
    <a href={href} target="_blank" rel="noopener" className="font-semibold text-brand-strong underline">
      {children}
      <span className="sr-only"> ({t("link.newTab")})</span>
    </a>
  );
}

interface TermsFieldProps {
  /** Polje se registruje ovdje, poslije polja iznad: tim redom se traži prvo neispravno polje za fokus. */
  register: UseFormRegister<RegisterFormInput>;
  error?: string;
}

export function TermsField({ register, error }: TermsFieldProps) {
  const { t } = useTranslation(I18N_NAMESPACE.AUTH);
  const id = useId();
  const errorId = `${id}-error`;

  return (
    <div className="mt-4 flex flex-col gap-1.5">
      <div className="flex items-center">
        <input
          id={id}
          type="checkbox"
          aria-required="true"
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
          className="size-5 flex-none accent-brand-strong rounded-xs aria-invalid:ring-2 aria-invalid:ring-danger"
          {...register("termsAccepted")}
        />
        <label htmlFor={id} className="min-h-touch min-w-0 flex-1 cursor-pointer content-center pl-3">
          <RequiredLabel>
            <Trans
              t={t}
              i18nKey="register.terms"
              components={{
                terms: <LegalLink href={CLIENT_ROUTE.TERMS_OF_USE} />,
                privacy: <LegalLink href={CLIENT_ROUTE.PRIVACY_POLICY} />,
              }}
            />
          </RequiredLabel>
        </label>
      </div>
      <FieldError id={errorId} message={error} />
    </div>
  );
}
