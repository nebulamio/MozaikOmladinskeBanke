import { useTranslation } from "react-i18next";
import type { PublicCallStats } from "@shared/api/callContract";
import type { CallStatus } from "@shared/constants/call.const";
import { PageTitle } from "../../../components/ui/PageTitle";
import { REDUCED_MOTION_QUERY } from "../../../components/ui/reducedMotion";
import { formatCount } from "../../../i18n/formatAmount";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { CALL_SECTIONS, callSectionId, STATUS_TONE, TILE_STYLE, TILE_TONE, type TileTone } from "./callList.const";
import { TileText } from "./TileText";

/** Ukras desno od naslova: tri reda kockica, u svakom jedna dvostruke širine. */
const MOSAIC: readonly { tone: TileTone; isWide?: boolean }[] = [
  { tone: "strong", isWide: true }, { tone: "orange" }, { tone: "pale" },
  { tone: "navy" }, { tone: "accent", isWide: true }, { tone: "brand" },
  { tone: "pale" }, { tone: "orange" }, { tone: "navy", isWide: true },
];
const TILE_DELAY_SECONDS = 0.05;
const COUNT_STYLE = "text-3xl leading-tight font-bold tracking-tight";

/** Dovodi dio na ekran i fokus na njegov naslov, da tastatura i čitač ekrana nastave odatle. */
function showSection(status: CallStatus): void {
  const heading = document.getElementById(callSectionId(status));
  heading?.scrollIntoView({ behavior: window.matchMedia(REDUCED_MOTION_QUERY).matches ? "auto" : "smooth" });
  heading?.focus({ preventScroll: true });
}

function CountTile({ status, count }: { status: CallStatus; count: number }) {
  const { t } = useTranslation(I18N_NAMESPACE.CALL_LIST);
  const style = `min-h-24 w-full text-left ${TILE_STYLE} ${TILE_TONE[STATUS_TONE[status]]}`;
  const content = (
    <TileText value={formatCount(count)} label={t(`stat.${status}`, { count })} valueClassName={COUNT_STYLE} />
  );
  // Dio bez poziva se ne prikazuje, pa brojka nema kuda voditi.
  if (count === 0) return <p className={style}>{content}</p>;
  return (
    <button type="button" onClick={() => showSection(status)} className={`transition hover:brightness-110 ${style}`}>
      {content}
      <span className="sr-only">{t("stat.jump", { section: t(`section.${status}`) })}</span>
    </button>
  );
}

interface CallsHeroProps {
  titleId: string;
  /** Prazno dok se brojke učitavaju; mjesto za njih je već zauzeto. */
  stats: PublicCallStats | undefined;
}

/** Uvod liste: naslov, rečenica, tri brojke koje vode na svoj dio i mozaik. */
export function CallsHero({ titleId, stats }: CallsHeroProps) {
  const { t } = useTranslation(I18N_NAMESPACE.CALL_LIST);
  return (
    <div className="grid items-center gap-x-12 gap-y-7 pt-6 pb-10 @4xl:grid-cols-[minmax(0,5fr)_minmax(0,4fr)] @4xl:pt-11">
      <div className="min-w-0">
        <PageTitle id={titleId} title={t("title")} className="leading-tight tracking-tight max-sm:text-4xl sm:text-display" />
        <p className="mt-3.5 max-w-xl text-lg text-muted">{t("lead")}</p>
        <div className="mt-7 min-h-24 max-w-140">
          {stats && (
            <ul className="grid grid-cols-3 gap-2">
              {CALL_SECTIONS.map((status) => (
                <li key={status} className="flex min-w-0">
                  <CountTile status={status} count={stats[status]} />
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
      <div aria-hidden="true" className="grid grid-cols-4 gap-2">
        {MOSAIC.map(({ tone, isWide }, index) => (
          <span
            key={index}
            className={`h-11 rounded-panel motion-safe:animate-tile-drop sm:h-22 @4xl:h-26 ${TILE_TONE[tone]} ${isWide ? "col-span-2" : ""}`}
            style={{ animationDelay: `${index * TILE_DELAY_SECONDS}s` }}
          />
        ))}
      </div>
    </div>
  );
}
