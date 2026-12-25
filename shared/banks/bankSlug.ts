import { BANK_NAME_PREFIX } from "../constants/bank.const";
import { dashedSlug } from "../text/slug";

/**
 * Početna javna adresa banke, po pravilu starog sistema za banke: „đ“ je „dj“, a svaki drugi znak crtica
 * („Prozor/Rama“ → `omladinska-banka-prozor-rama`). Isto pravilo je postojećim bankama upisala migracija.
 */
export function bankSlugFromPlace(place: string): string {
  return dashedSlug(`${BANK_NAME_PREFIX} ${place}`.toLowerCase().replaceAll("đ", "dj"));
}
