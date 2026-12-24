import { useId, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Mosaic } from "../../../components/ui/mosaic/Mosaic";
import { PageTitle } from "../../../components/ui/PageTitle";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { useCurrentUser } from "../useCurrentUser";

const WIDTH_STYLE = {
  form: { content: "max-w-form", panel: "lg:w-1/2" },
  /** Duga forma s dvije kolone polja. */
  page: { content: "max-w-page", panel: "lg:w-2/5" },
} as const;

interface AuthPageProps {
  title: string;
  width: keyof typeof WIDTH_STYLE;
  /** Izbor između prijave i registracije. */
  top?: ReactNode;
  children: ReactNode;
}

/**
 * Prijava, registracija i lozinka: forma lijevo, a desno tamna ploča s kockicama; na uskom ekranu ploča je ispod.
 * Prijavljena osoba (link za novu lozinku) ima svoj meni, pa ploče nema.
 */
export function AuthPage({ title, width, top, children }: AuthPageProps) {
  const titleId = useId();
  const { content, panel } = WIDTH_STYLE[width];
  const { data: currentUser } = useCurrentUser();

  return (
    <div data-auth-page className="flex flex-col gap-10 lg:flex-row lg:gap-8">
      <section aria-labelledby={titleId} className="min-w-0 flex-1 px-1 pt-4 lg:py-10">
        <div className={`mx-auto w-full ${content}`}>
          {top}
          <PageTitle id={titleId} title={title} className="mb-5 tracking-tight text-balance sm:text-3xl" />
          {children}
        </div>
      </section>
      {!currentUser && <AuthPanel className={panel} />}
    </div>
  );
}

function AuthPanel({ className }: { className: string }) {
  const { t } = useTranslation(I18N_NAMESPACE.AUTH);
  return (
    <div
      className={`flex shrink-0 flex-col justify-between gap-7 overflow-hidden rounded-shell bg-navy p-4 text-on-brand lg:sticky lg:top-[calc(var(--spacing-header)+1.25rem)] lg:h-[calc(100dvh-var(--spacing-header)-2.5rem)] lg:self-start ${className}`}
    >
      <p className="max-w-xl p-2 text-xl leading-snug font-semibold tracking-tight text-balance lg:p-8 xl:text-3xl">
        {t("slogan")}
      </p>
      <Mosaic shape="panel" className="ml-auto w-full max-w-160" />
    </div>
  );
}
