import type { UseQueryResult } from "@tanstack/react-query";
import type { ListResponse } from "@shared/api/listContract";
import { DataTable, type Column } from "./DataTable";
import { ListFrame } from "./ListFrame";

interface ListViewProps<TRow> {
  caption: string;
  query: UseQueryResult<ListResponse<TRow>>;
  columns: readonly Column<TRow>[];
  rowKey: (row: TRow) => number | string;
  onPageChange: (page: number) => void;
}

/** Lista kao tabela, sa svim stanjima liste. */
export function ListView<TRow>({ caption, query, columns, rowKey, onPageChange }: ListViewProps<TRow>) {
  return (
    <ListFrame query={query} onPageChange={onPageChange} footerClassName="border-t border-soft px-3.5 py-2">
      {(rows) => <DataTable caption={caption} columns={columns} rows={rows} rowKey={rowKey} />}
    </ListFrame>
  );
}
