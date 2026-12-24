import type { ReactNode } from "react";
import { ArrowDownIcon, ArrowUpIcon } from "../ui/icons";

export interface Column<TRow> {
  key: string;
  header: string;
  cell: (row: TRow) => ReactNode;
  /** Dugmad reda: uz desnu ivicu, na uskom ekranu u gornjem uglu kartice. */
  isActions?: boolean;
  /** Tri dugmeta u redu: naslov kartice im na uskom ekranu ostavlja više mjesta. */
  hasThreeActions?: boolean;
  /** Lista je poredana po ovoj koloni; klik na zaglavlje mijenja smjer. */
  sort?: ColumnSort;
}

interface ColumnSort {
  isAscending: boolean;
  onToggle: () => void;
  /** Šta klik radi, npr. „Datum registracije: poredaj od najstarijeg“. */
  toggleLabel: string;
}

const SORT_BUTTON_STYLE = "inline-flex min-h-touch items-center gap-1 font-semibold text-muted md:min-h-6";

function SortButton({ header, sort, className }: { header: string; sort: ColumnSort; className: string }) {
  const Icon = sort.isAscending ? ArrowUpIcon : ArrowDownIcon;
  return (
    <button
      type="button"
      aria-label={sort.toggleLabel}
      onClick={sort.onToggle}
      className={`${SORT_BUTTON_STYLE} ${className}`}
    >
      {header}
      <Icon className="size-3.5" />
    </button>
  );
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
  title: "flex min-h-touch items-center pb-1.5 md:table-cell md:min-w-44 xl:min-w-56",
  value: "flex items-center justify-between gap-4 py-1 md:table-cell",
  actions: "absolute top-2.5 right-1.5 md:static md:table-cell md:w-px md:text-right md:whitespace-nowrap",
} as const;
/** Mjesto koje naslov kartice ostavlja dugmadima u svom uglu. */
const TITLE_SPACE_STYLE = { two: "max-md:pr-24", three: "max-md:pr-36" } as const;

/**
 * Tabela na širokom ekranu, a na uskom svaki red postaje kartica s nazivom uz vrijednost.
 * Uloge su izričite, jer `display: block` inače skine značenje tabele za čitač ekrana.
 */
export function DataTable<TRow>({ caption, columns, rows, rowKey }: DataTableProps<TRow>) {
  const titleSpace = TITLE_SPACE_STYLE[columns.some(({ hasThreeActions }) => hasThreeActions) ? "three" : "two"];
  return (
    <div className="overflow-x-auto">
      {/* Na uskom ekranu zaglavlja nema, pa je dugme za redoslijed iznad kartica. */}
      {columns.map(
        ({ key, header, sort }) =>
          sort && <SortButton key={key} header={header} sort={sort} className="mx-3.5 mt-2 text-xs md:hidden" />,
      )}
      <table role="table" className="block w-full text-left md:table">
        <caption className="sr-only">{caption}</caption>
        <thead role="rowgroup" className="sr-only md:not-sr-only md:table-header-group">
          <tr role="row">
            {columns.map(({ key, header, isActions, sort }) => (
              <th
                key={key}
                role="columnheader"
                scope="col"
                aria-sort={sort && (sort.isAscending ? "ascending" : "descending")}
                className={`bg-row px-2 py-2.5 text-hint font-semibold text-muted xl:px-3.5 xl:whitespace-nowrap ${isActions ? "text-right" : ""}`}
              >
                {sort ? <SortButton header={header} sort={sort} className="max-md:hidden" /> : header}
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
                  <td
                    key={key}
                    role="cell"
                    className={`md:px-2 md:py-2.5 xl:px-3.5 md:align-middle ${CELL_STYLE[kind]} ${kind === "title" ? titleSpace : ""}`}
                  >
                    {kind === "value" && (
                      <span aria-hidden="true" className="shrink-0 text-muted md:hidden">
                        {header}
                      </span>
                    )}
                    <div
                      className={
                        kind === "value"
                          ? "min-w-0 max-md:flex max-md:justify-end max-md:text-right max-md:[&_ul]:justify-end"
                          : undefined
                      }
                    >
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
