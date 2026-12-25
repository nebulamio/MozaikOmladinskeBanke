import { BANK_NAME_PREFIX } from "../constants/bank.const";
import { SLUG_MAX_LENGTH } from "../constants/slug.const";

/**
 * Početna javna adresa banke, po pravilu starog sistema za banke: „đ“ je „dj“, a svaki drugi znak crtica
 * („Prozor/Rama“ → `omladinska-banka-prozor-rama`). Isto pravilo je postojećim bankama upisala migracija.
 */
export function bankSlugFromPlace(place: string): string {
  return `${BANK_NAME_PREFIX} ${place}`
    .toLowerCase()
    .replaceAll("đ", "dj")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .slice(0, SLUG_MAX_LENGTH)
    .replace(/^-+|-+$/g, "");
}
