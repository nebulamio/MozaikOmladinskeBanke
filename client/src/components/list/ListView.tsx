import { useRef } from "react";
import { useTranslation } from "react-i18next";
import type { UseQueryResult } from "@tanstack/react-query";
import type { ListResponse } from "@shared/api/listContract";
import { getApiErrorMessage } from "../../api/getApiErrorMessage";
import { Alert } from "../ui/Alert";
import { LoadError } from "../ui/LoadError";
import { LoadingState } from "../ui/LoadingState";
import { DataTable, type Column } from "./DataTable";
import { Pagination } from "./Pagination";

interface ListViewProps<TRow> {
  caption: string;
  query: UseQueryResult<ListResponse<TRow>>;
  columns: readonly Column<TRow>[];
  rowKey: (row: TRow) => number;
  onPageChange: (page: number) => void;
}

/** Sva stanja jedne liste: učitavanje, greška, prazno, tabela i stranice. */
export function ListView<TRow>({ caption, query, columns, rowKey, onPageChange }: ListViewProps<TRow>) {
  const { t } = useTranslation();
  const { data, error, isPlaceholderData, refetch } = query;
  const summary = useRef<HTMLParagraphElement>(null);

  function changePage(page: number): void {
    onPageChange(page);
    // Dugmad su ispod liste, a nova stranica se čita od početka.
    summary.current?.scrollIntoView({ block: "nearest" });
  }

  if (!data) return error ? <LoadError error={error} onRetry={() => void refetch()} /> : <LoadingState />;
  return (
    <div aria-busy={isPlaceholderData} className={isPlaceholderData ? "opacity-60" : undefined}>
      <Alert tone="error">{error && getApiErrorMessage(error)}</Alert>
      <p ref={summary} role="status" className="scroll-mt-20 py-2 text-muted">
        {data.total === 0 ? t("list.empty") : t("list.total", { total: data.total })}
      </p>
      {data.items.length > 0 && <DataTable caption={caption} columns={columns} rows={data.items} rowKey={rowKey} />}
      <Pagination page={data.page} pageSize={data.pageSize} total={data.total} onPageChange={changePage} />
    </div>
  );
}
