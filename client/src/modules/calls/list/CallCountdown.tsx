import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { useQueryClient } from "@tanstack/react-query";
import { MS_PER_DAY, MS_PER_HOUR, MS_PER_MINUTE, MS_PER_SECOND } from "@shared/constants/time.const";
import { queryKeys } from "../../../api/queryKeys";
import { formatCount } from "../../../i18n/formatAmount";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { TILE_STYLE, TILE_TONE, TILE_VALUE_STYLE } from "./callList.const";
import { TileText } from "./TileText";
import { useSecondsLeft } from "./useSecondsLeft";

/** Kockice odbrojavanja; `within` je veća jedinica u koju se ova prelijeva. */
const UNITS = [
  { unit: "days", ms: MS_PER_DAY, within: Infinity, tone: "accent" },
  { unit: "hours", ms: MS_PER_HOUR, within: MS_PER_DAY, tone: "orange" },
  { unit: "minutes", ms: MS_PER_MINUTE, within: MS_PER_HOUR, tone: "strong" },
  { unit: "seconds", ms: MS_PER_SECOND, within: MS_PER_MINUTE, tone: "navy" },
] as const;
/** Sati, minute i sekunde uvijek s dvije cifre, da se širina brojke ne mijenja. */
const CLOCK_DIGITS = 2;
const TILE_HEIGHT_STYLE = "min-h-23 @2xl:min-h-28";

/** Sat preglednika može žuriti ispred servera; lista se zato provjeri još nekoliko puta, pa stane. */
const DUE_REFRESH_MS = 15 * MS_PER_SECOND;
const DUE_REFRESH_ATTEMPTS = 4;

/** Kad odbrojavanje stigne do nule, poziv prelazi među otvorene: liste i brojke se učitavaju ponovo. */
function useRefreshWhenDue(isDue: boolean): void {
  const queryClient = useQueryClient();
  const hasCounted = useRef(false);

  useEffect(() => {
    if (!isDue) {
      hasCounted.current = true;
      return;
    }
    // Početak koji je prošao prije otvaranja stranice ništa ne osvježava: lista je upravo učitana.
    if (!hasCounted.current) return;
    let attempts = 0;
    function refresh(): void {
      attempts += 1;
      if (attempts >= DUE_REFRESH_ATTEMPTS) clearInterval(timer);
      // Više poziva može početi u isti čas: čitanje koje već traje se ne prekida i ne ponavlja.
      void queryClient.invalidateQueries({ queryKey: queryKeys.calls.lists }, { cancelRefetch: false });
    }
    const timer = setInterval(refresh, DUE_REFRESH_MS);
    refresh();
    return () => clearInterval(timer);
  }, [isDue, queryClient]);
}

interface CallCountdownProps {
  /** ISO vrijeme početka prijava. */
  startAt: string;
  className?: string;
}

/** Odbrojavanje do početka prijava. Jedino ono se crta svake sekunde; čitač ekrana ga čita kad osoba dođe do njega, ne pri svakoj izmjeni. */
export function CallCountdown({ startAt, className = "" }: CallCountdownProps) {
  const { t } = useTranslation(I18N_NAMESPACE.CALL_LIST);
  const left = useSecondsLeft(Date.parse(startAt)) * MS_PER_SECOND;
  const isDue = left === 0;
  useRefreshWhenDue(isDue);

  return (
    <div className={className}>
      {/* Stoji stalno, da čitač ekrana najavi kraj odbrojavanja. */}
      <p
        role="status"
        className={isDue ? `font-semibold ${TILE_HEIGHT_STYLE} ${TILE_STYLE} ${TILE_TONE.accent}` : "sr-only"}
      >
        {isDue && t("countdown.due")}
      </p>
      {!isDue && (
        <div role="timer" aria-label={t("countdown.label")} className="grid grid-cols-2 gap-2 @2xl:grid-cols-4">
          {UNITS.map(({ unit, ms, within, tone }) => {
            const count = Math.floor((left % within) / ms);
            return (
              <p key={unit} className={`${TILE_HEIGHT_STYLE} ${TILE_STYLE} ${TILE_TONE[tone]}`}>
                <TileText
                  value={within === Infinity ? formatCount(count) : String(count).padStart(CLOCK_DIGITS, "0")}
                  label={t(`countdown.${unit}`, { count })}
                  valueClassName={`tabular-nums ${TILE_VALUE_STYLE}`}
                />
              </p>
            );
          })}
        </div>
      )}
    </div>
  );
}
