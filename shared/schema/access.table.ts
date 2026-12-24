import { boolean, check, index, integer, jsonb, pgTable, primaryKey, text, uniqueIndex, varchar } from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";
import { ACCESS_AUDIT_TYPE, type AccessAuditType } from "../constants/accessAudit.const";
import { PACKAGE_NAME_MAX_LENGTH, SYSTEM_PACKAGE, type SystemPackageKey } from "../constants/package.const";
import type { ActionKey } from "../access/catalog";
import { actorColumn, auditColumns, deletedByRequiresDeletedAt, isNotDeleted, softDeleteColumns } from "./audit";
import { isNotBlank, isOneOf } from "./sqlConstraint";
import { createdAt } from "./timestamps";
import { users } from "./users.table";

/** Server po ovom imenu prepoznaje zauzet naziv. */
export const PACKAGES_NAME_UNIQUE = "packages_name_unique";

/** Akcije iz kataloga u kodu; server ih upisuje pri startu, da dodjele imaju strani ključ. */
export const accessActions = pgTable("access_actions", {
  key: text("key").$type<ActionKey>().primaryKey(),
  /** Akcija koje više nema u katalogu ostaje zbog historije, ali ne daje pristup. */
  isActive: boolean("is_active").notNull().default(true),
});

/** Imenovan skup akcija; izmjena važi odmah za sve koji ga imaju. */
export const packages = pgTable(
  "packages",
  {
    id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
    name: varchar("name", { length: PACKAGE_NAME_MAX_LENGTH }).notNull(),
    systemKey: text("system_key").$type<SystemPackageKey>().unique(),
    ...auditColumns(),
    ...softDeleteColumns(),
  },
  (table) => [
    // „Referent“ i „referent“ su isti naziv.
    uniqueIndex(PACKAGES_NAME_UNIQUE).on(sql`lower(${table.name})`).where(isNotDeleted(table.deletedAt)),
    check("packages_name_not_blank_check", isNotBlank(table.name)),
    check("packages_system_key_check", isOneOf(table.systemKey, Object.values(SYSTEM_PACKAGE))),
    check("packages_deleted_by_check", deletedByRequiresDeletedAt(table)),
    check("packages_system_not_deleted_check", sql`${table.systemKey} IS NULL OR ${table.deletedAt} IS NULL`),
  ],
);

/**
 * Vezne tabele (ova i dvije ispod) nemaju `deleted_at`: red se briše, a ko je i kada
 * šta dodao ili uklonio ostaje u `access_audit`, u istoj transakciji.
 */
export const packageActions = pgTable(
  "package_actions",
  {
    packageId: integer("package_id")
      .notNull()
      .references(() => packages.id, { onDelete: "cascade" }),
    actionKey: text("action_key")
      .$type<ActionKey>()
      .notNull()
      .references(() => accessActions.key, { onDelete: "restrict" }),
  },
  (table) => [primaryKey({ columns: [table.packageId, table.actionKey] })],
);

export const userPackages = pgTable(
  "user_packages",
  {
    userId: integer("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    packageId: integer("package_id")
      .notNull()
      .references(() => packages.id, { onDelete: "restrict" }),
    createdAt: createdAt(),
    createdBy: actorColumn("created_by"),
  },
  (table) => [
    primaryKey({ columns: [table.userId, table.packageId] }),
    // Broj osoba po paketu i filter liste po paketu.
    index("user_packages_package_id_idx").on(table.packageId),
  ],
);

/** Pojedinačne akcije osobe, pored onih iz paketa. */
export const userActions = pgTable(
  "user_actions",
  {
    userId: integer("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    actionKey: text("action_key")
      .$type<ActionKey>()
      .notNull()
      .references(() => accessActions.key, { onDelete: "restrict" }),
    createdAt: createdAt(),
    createdBy: actorColumn("created_by"),
  },
  (table) => [primaryKey({ columns: [table.userId, table.actionKey] })],
);

/** Ko je kome šta promijenio; samo upis, čuva se trajno. */
export const accessAudit = pgTable(
  "access_audit",
  {
    id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
    type: text("type").$type<AccessAuditType>().notNull(),
    /** Prazno = seed. */
    actorId: actorColumn("actor_id"),
    /** Osoba čiji je pristup ili stanje promijenjeno. */
    userId: integer("user_id").references(() => users.id, { onDelete: "restrict" }),
    packageId: integer("package_id").references(() => packages.id, { onDelete: "restrict" }),
    /** Stanje prije i poslije. */
    details: jsonb("details").$type<Record<string, unknown>>().notNull(),
    createdAt: createdAt(),
  },
  (table) => [
    check("access_audit_type_check", isOneOf(table.type, Object.values(ACCESS_AUDIT_TYPE))),
    check("access_audit_subject_check", sql`num_nonnulls(${table.userId}, ${table.packageId}) >= 1`),
    // Historija pristupa jedne osobe, najnovije prvo.
    index("access_audit_user_id_id_idx").on(table.userId, table.id),
  ],
);
