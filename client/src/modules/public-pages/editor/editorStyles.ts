/** Okvir oko podataka koji se na stranici ne vide kao tekst. */
export const EDITOR_BOX_STYLE =
  "w-full rounded-panel border-2 border-dashed border-field bg-card p-3 text-left text-sm text-ink";

/** Oznaka dugmeta koje otvara neispravan blok; `PageEditor` tu dovodi fokus. */
export const INVALID_BLOCK = { "data-invalid-block": "" } as const;
export const INVALID_BLOCK_SELECTOR = "[data-invalid-block]";
