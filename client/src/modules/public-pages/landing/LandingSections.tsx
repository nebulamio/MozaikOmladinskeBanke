import { useTranslation } from "react-i18next";
import { BUTTON_STYLE } from "../../../components/ui/buttonStyles";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { BlockZone } from "../blocks/BlockZone";
import { HeadingSection } from "../content/HeadingLevel";
import { EditableButton } from "../editor/EditableButton";
import { EditableText } from "../editor/EditableText";
import { LandingCards, type LandingCardsLook } from "./LandingCards";
import { StatMosaic } from "./StatMosaic";

/** Podloga ili linija do ivica ekrana, a sadržaj ostaje u širini stranice. Ista računica kao za blok „Banner“ (`TextBlocks.tsx`). */
const FULL_WIDTH_STYLE =
  "relative isolate before:absolute before:inset-y-0 before:left-[calc(50%-50cqw+var(--content-shift,0px))] before:-z-1 before:w-[100cqw]";
const SECTION_SPACE_STYLE = "py-12 @4xl:py-20";
const SECTION_TITLE_STYLE = "font-heading text-2xl leading-tight font-bold tracking-tight text-balance sm:text-4xl";
const BUTTON_SIZE_STYLE = "px-6 py-3.5 text-base";

interface CardSectionProps {
  section: "why" | "how" | "what";
  look: LandingCardsLook;
  bandStyle?: string;
  /** Na širokom ekranu naslov stoji lijevo, a kartice desno. */
  isSplit?: boolean;
}

const CARD_SECTIONS: readonly CardSectionProps[] = [
  { section: "why", look: "rows", bandStyle: "before:border-t before:border-divider", isSplit: true },
  { section: "how", look: "numbered", bandStyle: "before:bg-surface" },
  { section: "what", look: "columns" },
];

/** Cijela landing stranica; isti prikaz vide posjetilac i osoba koja je uređuje. */
export function LandingSections() {
  return (
    // Poništava donji razmak iz `AppLayout`, da tamnoplava traka stoji do dna; na užem ekranu je tu mjesto za dugme za kolačiće.
    <div className="mx-auto w-full max-w-screen lg:-mb-5">
      <Hero />
      {CARD_SECTIONS.map((section) => (
        <CardSection key={section.section} {...section} />
      ))}
      <CallToAction />
    </div>
  );
}

function Hero() {
  const { t } = useTranslation(I18N_NAMESPACE.PUBLIC_PAGES);
  return (
    <section aria-label={t("section.hero")} className="space-y-10 pt-6 pb-12 @4xl:pt-12 @4xl:pb-20">
      <div className="grid items-center gap-x-14 gap-y-12 @4xl:grid-cols-2">
        <div className="flex min-w-0 flex-col items-start gap-6">
          <EditableText
            name="hero.title"
            as="h1"
            label={t("field.title")}
            className="w-full font-heading text-4xl leading-tight font-bold tracking-tight sm:text-display"
          />
          <EditableText
            name="hero.subtitle"
            as="p"
            label={t("field.subtitle")}
            isOptional
            className="w-full text-lg text-muted"
          />
          <EditableButton name="hero.button" className={`${BUTTON_STYLE.primary} ${BUTTON_SIZE_STYLE}`} />
        </div>
        <div className="min-w-0 space-y-3.5">
          <EditableText
            name="hero.statsTitle"
            as="p"
            label={t("field.statsTitle")}
            isOptional
            className="text-base font-semibold"
          />
          <StatMosaic name="hero.stats" />
        </div>
      </div>
      <BlockZone name="hero.blocks" />
    </section>
  );
}

function CardSection({ section, look, bandStyle, isSplit = false }: CardSectionProps) {
  const { t } = useTranslation(I18N_NAMESPACE.PUBLIC_PAGES);
  return (
    <section
      aria-label={t(`section.${section}`)}
      className={`space-y-10 ${SECTION_SPACE_STYLE} ${bandStyle ? `${FULL_WIDTH_STYLE} ${bandStyle}` : ""}`}
    >
      <div className={`grid gap-x-18 gap-y-9 ${isSplit ? "@4xl:grid-cols-2" : ""}`}>
        <div className="max-w-page min-w-0 space-y-4">
          <EditableText name={`${section}.title`} as="h2" label={t("field.sectionTitle")} className={SECTION_TITLE_STYLE} />
          <EditableText
            name={`${section}.description`}
            as="p"
            label={t("field.sectionDescription")}
            isOptional
            className="text-base text-muted"
          />
        </div>
        <HeadingSection>
          <LandingCards name={`${section}.cards`} look={look} />
        </HeadingSection>
      </div>
      <HeadingSection>
        <BlockZone name={`${section}.blocks`} />
      </HeadingSection>
    </section>
  );
}

function CallToAction() {
  const { t } = useTranslation(I18N_NAMESPACE.PUBLIC_PAGES);
  return (
    <section
      aria-label={t("section.callToAction")}
      className={`text-on-navy before:bg-navy [&_textarea]:outline-on-brand ${FULL_WIDTH_STYLE}`}
    >
      <div className="flex flex-col items-start gap-x-14 gap-y-6 py-12 @4xl:flex-row @4xl:items-center @4xl:justify-between @4xl:py-16">
        <div className="w-full max-w-page min-w-0 space-y-2">
          <EditableText
            name="callToAction.title"
            as="h2"
            label={t("field.sectionTitle")}
            className={`text-on-brand ${SECTION_TITLE_STYLE}`}
          />
          <EditableText
            name="callToAction.description"
            as="p"
            label={t("field.sectionDescription")}
            isOptional
            className="text-base"
          />
        </div>
        <EditableButton
          name="callToAction.button"
          className={`shrink-0 focus-visible:outline-on-brand ${BUTTON_STYLE.accent} ${BUTTON_SIZE_STYLE}`}
        />
      </div>
    </section>
  );
}
