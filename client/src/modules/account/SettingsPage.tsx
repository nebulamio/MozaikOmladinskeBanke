import { useId, type ComponentType } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "wouter";
import { SETTINGS_ROUTE, SETTINGS_SECTION, type SettingsSection } from "../../app/clientRoutes.const";
import { SettingsIcon } from "../../components/ui/icons";
import { PageHero } from "../../components/ui/PageHero";
import { I18N_NAMESPACE } from "../../i18n/namespaces";
import { AccountSection } from "./components/AccountSection";
import { ChangePasswordForm } from "./components/ChangePasswordForm";
import { PrivacySection } from "./components/PrivacySection";
import { ProfileSection } from "./components/ProfileSection";

const SECTIONS = Object.values(SETTINGS_SECTION);

const SECTION_CONTENT: Record<SettingsSection, ComponentType> = {
  [SETTINGS_SECTION.PROFILE]: ProfileSection,
  [SETTINGS_SECTION.SECURITY]: ChangePasswordForm,
  [SETTINGS_SECTION.PRIVACY]: PrivacySection,
  [SETTINGS_SECTION.ACCOUNT]: AccountSection,
};

const SECTION_LINK_STYLE =
  "inline-flex min-h-touch items-center rounded-field bg-soft px-4 font-semibold transition-colors hover:bg-divider aria-[current=page]:bg-brand-strong aria-[current=page]:text-on-brand md:min-h-control forced-colors:aria-[current=page]:underline";

/** Postavke vlastitog računa; svaki dio je na svojoj adresi. */
export function SettingsPage({ section }: { section: SettingsSection }) {
  const { t } = useTranslation();
  const { t: tAccount } = useTranslation(I18N_NAMESPACE.ACCOUNT);
  const sectionTitleId = useId();
  const Content = SECTION_CONTENT[section];

  return (
    <div className="mx-auto w-full max-w-page">
      <PageHero
        title={t("nav.settings")}
        icon={SettingsIcon}
        tabTitle={tAccount("tabTitle", { section: tAccount(`section.${section}`), page: t("nav.settings") })}
      />
      <nav aria-label={tAccount("sections")} className="mt-4">
        <ul className="flex flex-wrap gap-2">
          {SECTIONS.map((item) => (
            <li key={item}>
              <Link
                href={SETTINGS_ROUTE[item]}
                aria-current={item === section ? "page" : undefined}
                className={SECTION_LINK_STYLE}
              >
                {tAccount(`section.${item}`)}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <section
        aria-labelledby={sectionTitleId}
        className="mt-4 rounded-panel border border-divider bg-card p-4 shadow-panel sm:p-6"
      >
        <h2 id={sectionTitleId} className="mb-4 font-heading text-lg font-bold">
          {tAccount(`section.${section}`)}
        </h2>
        <Content />
      </section>
    </div>
  );
}
