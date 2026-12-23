import type { ComponentType } from "react";
import { useTranslation } from "react-i18next";
import { LANDING_CARD_COUNT } from "@shared/constants/publicPage.const";
import type { LandingContent } from "@shared/validation/pageContent.schema";
import { BUTTON_STYLE } from "../../../components/ui/buttonStyles";
import {
  BuildingIcon,
  GraduationIcon,
  GrowthIcon,
  IdeaIcon,
  RocketIcon,
  ShieldIcon,
  TargetIcon,
  UserIcon,
} from "../../../components/ui/icons";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { EditableButton } from "../editor/EditableButton";
import { EditableText } from "../editor/EditableText";

type SectionIcon = ComponentType<{ className?: string }>;
/** Po jedna ikona za svaku od `LANDING_CARD_COUNT` kartica. */
type CardIcons = readonly SectionIcon[] & { length: typeof LANDING_CARD_COUNT };
type SectionKey = "why" | "how" | "what";

const Text = EditableText<LandingContent>;
const Button = EditableButton<LandingContent>;
const CARDS = Array.from({ length: LANDING_CARD_COUNT }, (_, index) => index);

const SECTIONS: readonly { section: SectionKey; icons: CardIcons; isNumbered: boolean }[] = [
  { section: "why", icons: [ShieldIcon, TargetIcon, RocketIcon], isNumbered: false },
  { section: "how", icons: [IdeaIcon, TargetIcon, GrowthIcon], isNumbered: true },
  { section: "what", icons: [UserIcon, BuildingIcon, GraduationIcon], isNumbered: false },
];

const PANEL_STYLE = "rounded-panel border border-divider shadow-panel";

/** Cijela landing stranica; isti prikaz vide posjetilac i osoba koja je uređuje. */
export function LandingSections({ titleTag }: { titleTag: "h1" | "h2" }) {
  return (
    <div className="mx-auto w-full max-w-screen space-y-10 sm:space-y-14">
      <Hero titleTag={titleTag} />
      {SECTIONS.map((section) => (
        <CardSection key={section.section} {...section} />
      ))}
      <CallToAction />
    </div>
  );
}

function Hero({ titleTag }: { titleTag: "h1" | "h2" }) {
  const { t } = useTranslation(I18N_NAMESPACE.PUBLIC_PAGES);
  return (
    <section
      aria-label={t("section.hero")}
      className={`relative overflow-hidden bg-hero px-4 py-10 text-center sm:px-10 sm:py-16 ${PANEL_STYLE}`}
    >
      <span aria-hidden="true" className="absolute -top-28 -right-16 size-72 rounded-full bg-card/55" />
      <span aria-hidden="true" className="absolute -bottom-24 -left-16 size-60 rounded-full bg-divider/40" />
      <div className="relative mx-auto flex max-w-4xl flex-col items-center gap-5">
        <Text
          name="hero.title"
          as={titleTag}
          label={t("field.title")}
          className="w-full font-heading text-3xl font-bold text-balance sm:text-5xl sm:leading-tight"
        />
        <Text name="hero.subtitle" as="p" label={t("field.subtitle")} isOptional className="w-full text-base text-muted sm:text-lg" />
        <Button labelName="hero.button.label" linkName="hero.button.link" className={`${BUTTON_STYLE.primary} px-6 text-base`} />
        <Text name="hero.statsTitle" as="p" label={t("field.statsTitle")} isOptional className="mt-4 w-full font-semibold" />
        <ul className="grid w-full gap-3 sm:grid-cols-3">
          {CARDS.map((index) => (
            <li key={index} className={`space-y-1 bg-card/90 p-4 ${PANEL_STYLE}`}>
              <Text
                name={`hero.stats.${index}.value`}
                as="p"
                label={t("field.statValue", { number: index + 1 })}
                className="font-heading text-3xl font-bold text-brand-strong"
              />
              <Text name={`hero.stats.${index}.label`} as="p" label={t("field.statLabel", { number: index + 1 })} className="text-muted" />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function CardSection({ section, icons, isNumbered }: (typeof SECTIONS)[number]) {
  const { t } = useTranslation(I18N_NAMESPACE.PUBLIC_PAGES);
  return (
    <section aria-label={t(`section.${section}`)}>
      <div className="mx-auto mb-6 max-w-3xl space-y-3 text-center">
        <Text
          name={`${section}.title`}
          as="h2"
          label={t("field.sectionTitle")}
          className="font-heading text-2xl font-bold text-balance sm:text-3xl"
        />
        <Text
          name={`${section}.description`}
          as="p"
          label={t("field.sectionDescription")} isOptional
          className="text-base text-muted"
        />
      </div>
      <ul className="grid gap-4 md:grid-cols-3">
        {icons.map((CardIcon, index) => (
          <li key={index} className={`space-y-3 bg-card p-5 ${PANEL_STYLE}`}>
            <div className="flex items-center justify-between">
              <span className="grid size-12 place-items-center rounded-panel bg-tile text-sidebar-ink shadow-raised">
                <CardIcon className="size-6" />
              </span>
              {isNumbered && (
                <span aria-hidden="true" className="font-heading text-3xl font-bold text-brand">
                  {String(index + 1).padStart(2, "0")}
                </span>
              )}
            </div>
            <Text
              name={`${section}.cards.${index}.title`}
              as="h3"
              label={t("field.cardTitle", { number: index + 1 })}
              className="font-heading text-lg font-bold"
            />
            <Text
              name={`${section}.cards.${index}.description`}
              as="p"
              label={t("field.cardDescription", { number: index + 1 })}
              isOptional
              className="text-muted"
            />
          </li>
        ))}
      </ul>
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
        <Text
          name="callToAction.title"
          as="h2"
          label={t("field.sectionTitle")}
          className="w-full font-heading text-2xl font-bold text-balance sm:text-3xl"
        />
        <Text name="callToAction.description" as="p" label={t("field.sectionDescription")} isOptional className="w-full text-base" />
        <Button
          labelName="callToAction.button.label"
          linkName="callToAction.button.link"
          className={`${BUTTON_STYLE.secondary} px-6 text-base focus-visible:outline-on-brand`}
        />
      </div>
    </section>
  );
}
