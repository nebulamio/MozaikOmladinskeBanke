import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { CALL_STATUS, type CallStatus } from "@shared/constants/call.const";
import { formatCount } from "../../../i18n/formatAmount";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { FULL_WIDTH_STYLE } from "../../../components/ui/fullWidthStyle";
import { callSectionId, STATUS_TONE, TILE_TONE, type TileTone } from "./callList.const";

/** Podloga dijela, do ivica ekrana. */
const BAND_STYLE = {
  [CALL_STATUS.OPEN]: "before:bg-surface",
  [CALL_STATUS.SCHEDULED]: "before:border-t before:border-divider",
  [CALL_STATUS.CLOSED]: "before:bg-surface",
} as const satisfies Record<CallStatus, string>;

/** Stepenice od kockica uz desnu ivicu naslova, red po red; `null` je prazno mjesto. */
const SQUARES: readonly (TileTone | null)[] = [
  null, null, null, null, "brand", "navy", "orange",
  null, "light", "navy", "brand", "orange", "accent", "navy",
  "brand", "light", "brand", "accent", "orange", "brand", "navy",
];

interface CallSectionProps {
  status: CallStatus;
  /** Broj poziva u dijelu, bez obzira na filter. */
  count: number;
  /** Uz naslov, npr. filter. */
  controls?: ReactNode;
  children: ReactNode;
}

/** Dio liste: kocka s brojem, naslov i pozivi tog statusa. */
export function CallSection({ status, count, controls, children }: CallSectionProps) {
  const { t } = useTranslation(I18N_NAMESPACE.CALL_LIST);
  const title = t(`section.${status}`);
  return (
    <section
      aria-label={t("section.withCount", { title, count })}
      className={`py-9 @4xl:py-11 ${FULL_WIDTH_STYLE} ${BAND_STYLE[status]}`}
    >
      <div className="mb-5.5 flex flex-wrap items-center gap-x-4.5 gap-y-3.5">
        <span
          aria-hidden="true"
          className={`grid size-13 shrink-0 place-items-center rounded-panel text-2xl font-bold sm:size-16 sm:text-3xl ${TILE_TONE[STATUS_TONE[status]]}`}
        >
          {formatCount(count)}
        </span>
        <h2
          id={callSectionId(status)}
          tabIndex={-1}
          className="min-w-0 font-heading text-2xl leading-tight font-bold tracking-tight wrap-break-word outline-none sm:text-4xl"
        >
          {title}
        </h2>
        {controls}
        <span aria-hidden="true" className="ml-auto grid grid-cols-7 gap-1 max-sm:hidden">
          {SQUARES.map((tone, index) => (
            <span key={index} className={`size-4.5 rounded-sm ${tone ? TILE_TONE[tone] : ""}`} />
          ))}
        </span>
      </div>
      {children}
    </section>
  );
}
