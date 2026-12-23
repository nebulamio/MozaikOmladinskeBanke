import type { ReactNode } from "react";

export interface Column<TRow> {
  key: string;
  header: string;
  cell: (row: TRow) => ReactNode;
}

interface DataTableProps<TRow> {
  /** Naziv tabele za čitač ekrana. */
  caption: string;
  columns: readonly Column<TRow>[];
  rows: readonly TRow[];
  rowKey: (row: TRow) => number;
}

/**
 * Tabela na širokom ekranu, a na uskom svaki red postaje kartica s nazivom uz vrijednost.
 * Uloge su izričite, jer `display: block` inače skine značenje tabele za čitač ekrana.
 */
export function DataTable<TRow>({ caption, columns, rows, rowKey }: DataTableProps<TRow>) {
  return (
    <table role="table" className="block w-full text-left md:table">
      <caption className="sr-only">{caption}</caption>
      <thead role="rowgroup" className="sr-only md:not-sr-only md:table-header-group">
        <tr role="row">
          {columns.map(({ key, header }) => (
            <th key={key} role="columnheader" scope="col" className="px-3 py-2 font-semibold text-muted">
              {header}
            </th>
          ))}
        </tr>
      </thead>
      <tbody role="rowgroup" className="block md:table-row-group">
        {rows.map((row) => (
          <tr key={rowKey(row)} role="row" className="block border-t border-line py-3 md:table-row md:py-0">
            {columns.map(({ key, header, cell }) => (
              <td
                key={key}
                role="cell"
                className="flex items-center justify-between gap-4 py-1 md:table-cell md:px-3 md:py-2.5 md:align-middle"
              >
                <span aria-hidden="true" className="shrink-0 text-muted md:hidden">
                  {header}
                </span>
                <div className="min-w-0 max-md:flex max-md:justify-end max-md:text-right">{cell(row)}</div>
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
