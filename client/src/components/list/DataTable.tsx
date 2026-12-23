import type { ReactNode } from "react";

export interface Column<TRow> {
  key: string;
  header: string;
  cell: (row: TRow) => ReactNode;
  /** Dugmad reda: uz desnu ivicu, na uskom ekranu u gornjem uglu kartice. */
  isActions?: boolean;
}

interface DataTableProps<TRow> {
  /** Naziv tabele za čitač ekrana. */
  caption: string;
  /** Prva kolona je naziv reda i na uskom ekranu stoji kao naslov kartice. */
  columns: readonly Column<TRow>[];
  rows: readonly TRow[];
  rowKey: (row: TRow) => number | string;
}

const CELL_STYLE = {
  title: "flex min-h-touch items-center pb-1.5 max-md:pr-24 md:table-cell md:min-w-48 xl:min-w-56",
  value: "flex items-center justify-between gap-4 py-1 md:table-cell",
  actions: "absolute top-2.5 right-1.5 md:static md:table-cell md:w-px md:text-right md:whitespace-nowrap",
} as const;

/**
 * Tabela na širokom ekranu, a na uskom svaki red postaje kartica s nazivom uz vrijednost.
 * Uloge su izričite, jer `display: block` inače skine značenje tabele za čitač ekrana.
 */
export function DataTable<TRow>({ caption, columns, rows, rowKey }: DataTableProps<TRow>) {
  return (
    <div className="overflow-x-auto">
      <table role="table" className="block w-full text-left md:table">
        <caption className="sr-only">{caption}</caption>
        <thead role="rowgroup" className="sr-only md:not-sr-only md:table-header-group">
          <tr role="row">
            {columns.map(({ key, header, isActions }) => (
              <th
                key={key}
                role="columnheader"
                scope="col"
                className="px-2 py-2.5 text-xs xl:px-3.5 font-semibold tracking-wider text-muted uppercase xl:whitespace-nowrap"
              >
                {isActions ? <span className="sr-only">{header}</span> : header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody role="rowgroup" className="block md:table-row-group">
          {rows.map((row) => (
            <tr
              key={rowKey(row)}
              role="row"
              className="relative block border-t border-soft px-3.5 py-3 transition-colors hover:bg-row max-md:first:border-t-0 md:table-row"
            >
              {columns.map(({ key, header, cell, isActions }, index) => {
                const kind = isActions ? "actions" : index === 0 ? "title" : "value";
                return (
                  <td key={key} role="cell" className={`md:px-2 md:py-2.5 xl:px-3.5 md:align-middle ${CELL_STYLE[kind]}`}>
                    {kind === "value" && (
                      <span aria-hidden="true" className="shrink-0 text-muted md:hidden">
                        {header}
                      </span>
                    )}
                    <div className={kind === "value" ? "min-w-0 max-md:flex max-md:justify-end max-md:text-right max-md:[&_ul]:justify-end" : undefined}>
                      {cell(row)}
                    </div>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
