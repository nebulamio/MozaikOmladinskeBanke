import { useTranslation } from "react-i18next";
import { BUTTON_STYLE } from "../../../components/ui/buttonStyles";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { BlockZone } from "../blocks/BlockZone";
import { Cards } from "../content/Cards";
import { PANEL_STYLE } from "../content/contentStyles";
import { HeadingSection } from "../content/HeadingLevel";
import { Stats } from "../content/Stats";
import { EditableButton } from "../editor/EditableButton";
import { EditableText } from "../editor/EditableText";

const SECTIONS = [
  { section: "why", isNumbered: false },
  { section: "how", isNumbered: true },
  { section: "what", isNumbered: false },
] as const;

/** Cijela landing stranica; isti prikaz vide posjetilac i osoba koja je uređuje. */
export function LandingSections() {
  return (
    <div className="mx-auto w-full max-w-screen space-y-10 sm:space-y-14">
      <Hero />
      {SECTIONS.map((section) => (
        <CardSection key={section.section} {...section} />
      ))}
      <CallToAction />
    </div>
  );
}

function Hero() {
  const { t } = useTranslation(I18N_NAMESPACE.PUBLIC_PAGES);
  return (
    <section
      aria-label={t("section.hero")}
      className={`relative overflow-hidden bg-hero px-4 py-10 text-center sm:px-10 sm:py-16 ${PANEL_STYLE}`}
    >
      <span aria-hidden="true" className="absolute -top-28 -right-16 size-72 rounded-full bg-card/55" />
      <span aria-hidden="true" className="absolute -bottom-24 -left-16 size-60 rounded-full bg-divider/40" />
      <div className="relative mx-auto flex max-w-4xl flex-col items-center gap-5">
        <EditableText
          name="hero.title"
          as="h1"
          label={t("field.title")}
          className="w-full font-heading text-3xl font-bold text-balance sm:text-5xl sm:leading-tight"
        />
        <EditableText
          name="hero.subtitle"
          as="p"
          label={t("field.subtitle")}
          isOptional
          className="w-full text-base text-muted sm:text-lg"
        />
        <EditableButton name="hero.button" className={`${BUTTON_STYLE.primary} px-6 text-base`} />
        <EditableText
          name="hero.statsTitle"
          as="p"
          label={t("field.statsTitle")}
          isOptional
          className="mt-4 w-full font-semibold"
        />
        <Stats name="hero.stats" valueClassName="text-brand-strong" />
        <BlockZone name="hero.blocks" />
      </div>
    </section>
  );
}

function CardSection({ section, isNumbered }: (typeof SECTIONS)[number]) {
  const { t } = useTranslation(I18N_NAMESPACE.PUBLIC_PAGES);
  return (
    <section aria-label={t(`section.${section}`)}>
      <div className="mx-auto mb-6 max-w-3xl space-y-3 text-center">
        <EditableText
          name={`${section}.title`}
          as="h2"
          label={t("field.sectionTitle")}
          className="font-heading text-2xl font-bold text-balance sm:text-3xl"
        />
        <EditableText
          name={`${section}.description`}
          as="p"
          label={t("field.sectionDescription")}
          isOptional
          className="text-base text-muted"
        />
      </div>
      <HeadingSection>
        <div className="space-y-5">
          <Cards name={`${section}.cards`} isNumbered={isNumbered} />
          <BlockZone name={`${section}.blocks`} />
        </div>
      </HeadingSection>
    </section>
  );
}

function CallToAction() {
  const { t } = useTranslation(I18N_NAMESPACE.PUBLIC_PAGES);
  return (
    <section
      aria-label={t("section.callToAction")}
      className="rounded-panel bg-linear-to-r from-brand-deep to-brand-strong px-4 py-10 text-center text-on-brand shadow-panel sm:px-10 sm:py-14 [&_textarea]:outline-on-brand"
    >
      <div className="mx-auto flex max-w-3xl flex-col items-center gap-4">
        <EditableText
          name="callToAction.title"
          as="h2"
          label={t("field.sectionTitle")}
          className="w-full font-heading text-2xl font-bold text-balance sm:text-3xl"
        />
        <EditableText
          name="callToAction.description"
          as="p"
          label={t("field.sectionDescription")}
          isOptional
          className="w-full text-base"
        />
        <EditableButton
          name="callToAction.button"
          className={`${BUTTON_STYLE.secondary} px-6 text-base focus-visible:outline-on-brand`}
        />
      </div>
    </section>
  );
}
