import { useTranslation } from "react-i18next";
import { Link } from "wouter";
import { CLIENT_ROUTE } from "../../../app/clientRoutes.const";
import { BUTTON_STYLE } from "../../../components/ui/buttonStyles";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { useIsEditing } from "../../public-pages/editor/PageContentContext";
import { BAND_STYLE, BAND_TONE_STYLE, HIDDEN_PART_STYLE, SECTION_TITLE_STYLE, SPLIT_STYLE } from "./callPageStyles";
import { SectionDots } from "./SectionDots";
import { VisibilitySwitch } from "./VisibilitySwitch";
import { useCallPageValue } from "./useCallPageValue";

/** Kartice su iste na svakom pozivu; tekstovi su u katalogu pod istim ključem. */
const HELP_CARDS = [
  { key: "support", href: CLIENT_ROUTE.HELP },
  { key: "application", href: CLIENT_ROUTE.YOUTH_BANKS },
] as const;

/** Od koje boje kreću kockice iznad naslova. */
const DOTS_OFFSET = 2;

/** „Trebaš pomoć?“: kuda s tehničkim problemom, a kuda s pitanjem o grantu. Osoba koja uređuje ovaj dio može sakriti. */
export function CallHelp() {
  const { t } = useTranslation(I18N_NAMESPACE.CALL_PAGE);
  const isEditing = useIsEditing();
  const hasHelp = useCallPageValue("hasHelp");
  if (!hasHelp && !isEditing) return null;

  return (
    <section className={`${BAND_STYLE} ${BAND_TONE_STYLE[0]}`}>
      {isEditing && <VisibilitySwitch name="hasHelp" label={t("help.show")} className="mb-4" />}
      <div className={`${SPLIT_STYLE} ${hasHelp ? "" : HIDDEN_PART_STYLE}`}>
        <div className="min-w-0">
          <SectionDots offset={DOTS_OFFSET} />
          <h2 className={SECTION_TITLE_STYLE}>{t("help.title")}</h2>
        </div>
        <ul className="grid min-w-0 gap-2 sm:grid-cols-2">
          {HELP_CARDS.map(({ key, href }) => (
            <li key={key} className="flex min-w-0 flex-col items-start gap-3 rounded-shell border border-divider bg-card p-5.5">
              <h3 className="font-heading text-lg leading-snug font-semibold">{t(`help.${key}.title`)}</h3>
              <p className="text-base text-muted">{t(`help.${key}.text`)}</p>
              <Link href={href} className={`${BUTTON_STYLE.secondary} mt-auto py-2 text-center`}>
                {t(`help.${key}.button`)}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
