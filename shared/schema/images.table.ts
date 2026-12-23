import { pgTable, uuid } from "drizzle-orm/pg-core";
import { actorColumn } from "./audit";
import { createdAt } from "./timestamps";

/** Učitane slike. Fajl je u skladištu pod istim id-jem; slika se poslije učitavanja ne mijenja. */
export const images = pgTable("images", {
  /** Pravi ga servis. Slika je javna, pa se id ne smije moći pogoditi. */
  id: uuid("id").primaryKey(),
  createdAt: createdAt(),
  createdBy: actorColumn("created_by").notNull(),
});
