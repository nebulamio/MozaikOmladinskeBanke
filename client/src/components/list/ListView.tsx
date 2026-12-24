import { useRef } from "react";
import { useTranslation } from "react-i18next";
import type { UseQueryResult } from "@tanstack/react-query";
import type { ListResponse } from "@shared/api/listContract";
import { LoadError } from "../ui/LoadError";
import { LoadingState } from "../ui/LoadingState";
import { DataTable, type Column } from "./DataTable";
import { ListAlert } from "./ListAlert";
import { Pagination } from "./Pagination";

interface ListViewProps<TRow> {
  caption: string;
  query: UseQueryResult<ListResponse<TRow>>;
  columns: readonly Column<TRow>[];
  rowKey: (row: TRow) => number | string;
  onPageChange: (page: number) => void;
}

/** Sva stanja jedne liste: učitavanje, greška, prazno, tabela i stranice. */
export function ListView<TRow>({ caption, query, columns, rowKey, onPageChange }: ListViewProps<TRow>) {
  const { t } = useTranslation();
  const { data, error, isPlaceholderData, refetch } = query;
  const top = useRef<HTMLDivElement>(null);

  function changePage(page: number): void {
    onPageChange(page);
    // Dugmad su ispod liste, a nova stranica se čita od početka.
    top.current?.scrollIntoView({ block: "nearest" });
  }

  if (!data) return error ? <LoadError error={error} onRetry={() => void refetch()} /> : <LoadingState />;
  const { items, page, pageSize, total } = data;
  const from = (page - 1) * pageSize + 1;
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  return (
    <div aria-busy={isPlaceholderData} className={isPlaceholderData ? "opacity-60" : undefined}>
      <div ref={top} className="scroll-mt-20" />
      <ListAlert error={error} />
      {items.length > 0 && <DataTable caption={caption} columns={columns} rows={items} rowKey={rowKey} />}
      <div className="flex min-h-13 flex-wrap items-center justify-between gap-x-4 gap-y-1 border-t border-soft px-3.5 py-2">
        <p role="status" className="text-hint text-muted">
          {items.length === 0 ? t("list.empty") : t("list.range", { from, to: from + items.length - 1, total })}
        </p>
        <Pagination page={page} pageCount={pageCount} onPageChange={changePage} />
      </div>
    </div>
  );
}
