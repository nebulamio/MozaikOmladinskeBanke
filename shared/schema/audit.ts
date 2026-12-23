import { sql, type SQL } from "drizzle-orm";
import { integer, type AnyPgColumn, type PgColumn } from "drizzle-orm/pg-core";
import { createdAt, timestamptz } from "./timestamps";
import { users } from "./users.table";

/**
 * `onDelete` u šemi važi samo za fizičko brisanje; osobe se brišu postavljanjem `deleted_at`.
 * Ko je promijenio red. Osobe se ne brišu (samo `deleted_at`), pa je RESTRICT siguran,
 * a indeks na ovim kolonama ne treba: nijedan upit ne traži po njima.
 * Prazno = radnja nije došla od prijavljene osobe (samostalna registracija, seed ili uvoz iz starog sistema).
 */
export function actorColumn(name: string) {
  return integer(name).references((): AnyPgColumn => users.id, { onDelete: "restrict" });
}

/** Svaka tabela s podacima koje ljudi unose i mijenjaju: kada i ko je kreirao i zadnji mijenjao. */
export function auditColumns() {
  return {
    createdAt: createdAt(),
    createdBy: actorColumn("created_by"),
    updatedAt: timestamptz("updated_at")
      .notNull()
      .defaultNow()
      // Vrijeme iz baze, kao i `defaultNow()`, a ne sat aplikacije.
      .$onUpdate(() => sql`now()`),
    updatedBy: actorColumn("updated_by"),
  };
}

/** Brisanje bez gubitka historije: red ostaje, a upiti ga isključuju po `deleted_at`. */
export function softDeleteColumns() {
  return {
    deletedAt: timestamptz("deleted_at"),
    deletedBy: actorColumn("deleted_by"),
  };
}

/** `deleted_by` ima smisla samo uz `deleted_at`. */
export function deletedByRequiresDeletedAt(columns: { deletedAt: PgColumn; deletedBy: PgColumn }): SQL {
  return sql`${columns.deletedBy} IS NULL OR ${columns.deletedAt} IS NOT NULL`;
}

/** Uslov za aktivne (neobrisane) redove; koristi se i u djelimičnim unique indeksima. */
export function isNotDeleted(deletedAt: PgColumn): SQL {
  return sql`${deletedAt} IS NULL`;
}
