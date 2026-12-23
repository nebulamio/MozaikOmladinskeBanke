import { useId } from "react";
import { useTranslation } from "react-i18next";
import { PageTitle } from "../../components/ui/PageTitle";
import { I18N_NAMESPACE } from "../../i18n/namespaces";
import { useCurrentUser } from "../auth/useCurrentUser";
import { PANEL_STYLE } from "../public-pages/content/contentStyles";
import { ContactForm } from "./ContactForm";
import { HELP_TOPIC_ARTICLES, HELP_VIEW, HELP_VIEWS } from "./help.const";
import { HelpTopic } from "./HelpTopic";
import { useHelpView } from "./useHelpView";

const GUEST_FORM_KEY = "guest";

/** Pomoć: česta pitanja po temama i obrazac „Kontaktiraj nas“. Vide je i posjetilac i prijavljena osoba. */
export function HelpPage() {
  const { t } = useTranslation(I18N_NAMESPACE.HELP);
  const titleId = useId();
  const viewTitleId = useId();
  const view = useHelpView();
  const { data: user, isFetched } = useCurrentUser();

  return (
    <div className="mx-auto w-full max-w-page">
      <PageTitle id={titleId} title={t("title")} className="mb-4" />
      <nav aria-label={t("views")} className="mb-4 flex flex-wrap gap-2">
        {HELP_VIEWS.map((item) => (
          <a
            key={item}
            href={`#${item}`}
            aria-current={item === view ? "true" : undefined}
            className="flex min-h-touch items-center rounded-field border border-line bg-card px-4 font-semibold text-muted hover:text-brand-strong aria-[current=true]:border-brand-strong aria-[current=true]:bg-surface aria-[current=true]:text-brand-strong"
          >
            {t(`view.${item}`)}
          </a>
        ))}
      </nav>
      <section aria-labelledby={viewTitleId} className={`bg-card p-4 sm:p-7 ${PANEL_STYLE}`}>
        <h2 id={viewTitleId} className="mb-4 font-heading text-xl font-bold wrap-anywhere">
          {t(`view.${view}`)}
        </h2>
        {view === HELP_VIEW.CONTACT ? (
          // Dok se osoba učitava, ne zna se čiji email ide u polje; novi ključ prazni formu poslije prijave ili odjave.
          isFetched && <ContactForm key={user?.id ?? GUEST_FORM_KEY} user={user ?? null} />
        ) : (
          <HelpTopic articles={HELP_TOPIC_ARTICLES[view]} />
        )}
      </section>
    </div>
  );
}
