import type { ReactNode } from "react";
import type { TFunction } from "i18next";
import { useTranslation } from "react-i18next";
import { BUTTON_STYLE } from "../ui/buttonStyles";
import { CalendarIcon } from "../ui/icons";
import { Popover } from "../ui/Popover";
import { FILTER_STYLE, LABEL_STYLE } from "./filterStyles";

/** Datumi `YYYY-MM-DD`, oba uključena. */
export interface Range {
  from: string | undefined;
  to: string | undefined;
}

/** Raspon riječima; `start` i `end` su već ispisani datumi. */
export function describeRange(start: string | undefined, end: string | undefined, t: TFunction): string {
  if (start === undefined) return end === undefined ? t("list.allDates") : t("list.dateUntil", { date: end });
  if (end === undefined) return t("list.dateSince", { date: start });
  return start === end ? start : t("list.dateRange", { from: start, to: end });
}

interface RangePopoverProps {
  label: string;
  /** Izabrani raspon, iz `describeRange`. */
  text: string;
  isEmpty: boolean;
  /** Greška u izboru; čitač ekrana je čuje uz raspon. */
  error?: string;
  onClear: () => void;
  children: ReactNode;
}

/** Polje filtera koje otvara karticu s izborom raspona. */
export function RangePopover({ label, text, isEmpty, error, onClear, children }: RangePopoverProps) {
  const { t } = useTranslation();
  return (
    <>
      <span className={LABEL_STYLE}>{label}</span>
      <Popover
        anchor="field"
        panelLabel={label}
        label={t("list.dateRangeLabel", { label, range: error ? `${text}; ${error}` : text })}
        buttonClassName={`${FILTER_STYLE} flex items-center justify-between gap-2 text-left ${error ? "border-danger" : ""}`}
        trigger={
          <>
            <span className={`truncate ${isEmpty ? "text-muted" : ""}`}>{text}</span>
            <CalendarIcon className="size-4 shrink-0 text-muted" />
          </>
        }
      >
        {(close) => (
          <div className="grid gap-3 p-3">
            {children}
            <div className="flex justify-between gap-2 border-t border-soft pt-3">
              <button type="button" onClick={onClear} className={BUTTON_STYLE.secondary}>
                {t("list.dateRangeClear")}
              </button>
              <button type="button" onClick={close} className={BUTTON_STYLE.primary}>
                {t("list.dateRangeDone")}
              </button>
            </div>
          </div>
        )}
      </Popover>
    </>
  );
}
