import { useTranslation } from "react-i18next";
import { ICON_BUTTON_STYLE } from "../ui/buttonStyles";
import { ChevronIcon } from "../ui/icons";
import { pageNumbers } from "./pageNumbers";

interface PaginationProps {
  page: number;
  pageCount: number;
  onPageChange: (page: number) => void;
}

export function Pagination({ page, pageCount, onPageChange }: PaginationProps) {
  const { t } = useTranslation();
  // Izmjena može isprazniti zadnju stranicu; tada mora ostati put nazad.
  if (pageCount === 1 && page === 1) return null;
  const isFirst = page <= 1;
  const isLast = page >= pageCount;
  const numbers = pageNumbers(page, pageCount);
  /** Broj uz „…“ koji nije ni prva, ni zadnja, ni trenutna stranica: na telefonu se izostavlja, da sve stane u jedan red. */
  const isExtra = (number: number, index: number) =>
    number !== 1 && number !== page && number !== pageCount && (numbers[index - 1] === null || numbers[index + 1] === null);

  return (
    <nav aria-label={t("list.pages")} className="flex flex-wrap items-center gap-0.5">
      <button
        type="button"
        aria-label={t("list.previous")}
        aria-disabled={isFirst}
        onClick={() => !isFirst && onPageChange(Math.min(page - 1, pageCount))}
        className={ICON_BUTTON_STYLE}
      >
        <ChevronIcon className="size-4 rotate-180" />
      </button>
      {numbers.map((number, index) =>
        number === null ? (
          <span key={`gap-${index}`} aria-hidden="true">
            …
          </span>
        ) : (
          <button
            key={number}
            type="button"
            aria-label={t("list.page", { page: number, pageCount })}
            aria-current={number === page ? "page" : undefined}
            onClick={() => number !== page && onPageChange(number)}
            className={`${ICON_BUTTON_STYLE} font-semibold aria-[current=page]:bg-navy aria-[current=page]:text-on-brand ${isExtra(number, index) ? "max-sm:hidden" : ""}`}
          >
            {number}
          </button>
        ),
      )}
      <button
        type="button"
        aria-label={t("list.next")}
        aria-disabled={isLast}
        onClick={() => !isLast && onPageChange(page + 1)}
        className={ICON_BUTTON_STYLE}
      >
        <ChevronIcon className="size-4" />
      </button>
    </nav>
  );
}
