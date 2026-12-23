import { useTranslation } from "react-i18next";
import { BUTTON_STYLE } from "../ui/buttonStyles";

interface PaginationProps {
  page: number;
  pageSize: number;
  total: number;
  onPageChange: (page: number) => void;
}

export function Pagination({ page, pageSize, total, onPageChange }: PaginationProps) {
  const { t } = useTranslation();
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  // Izmjena može isprazniti zadnju stranicu; tada mora ostati put nazad.
  if (pageCount === 1 && page === 1) return null;
  const isFirst = page <= 1;
  const isLast = page >= pageCount;

  return (
    <nav aria-label={t("list.pages")} className="flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3">
      <button
        type="button"
        aria-disabled={isFirst}
        onClick={() => !isFirst && onPageChange(Math.min(page - 1, pageCount))}
        className={BUTTON_STYLE.outline}
      >
        {t("list.previous")}
      </button>
      <span>{t("list.page", { page, pageCount })}</span>
      <button
        type="button"
        aria-disabled={isLast}
        onClick={() => !isLast && onPageChange(page + 1)}
        className={BUTTON_STYLE.outline}
      >
        {t("list.next")}
      </button>
    </nav>
  );
}
