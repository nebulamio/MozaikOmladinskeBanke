/** Početne boje novog bloka. */
export const CONTENT_COLOR = {
  /** Ista kao `--color-brand-strong`. */
  CARD_ICON: "#1d6491",
  BUTTON_BACKGROUND: "#1d6491",
  BUTTON_TEXT: "#ffffff",
  BANNER: "#15803d",
  /** Izabrana kategorija i link „Pročitaj više“; ista kao u starom sistemu. */
  ARTICLES: "#2563eb",
  STAT_BACKGROUND: "#ffffff",
  STAT_VALUE: "#1d6491",
  STAT_LABEL: "#55636f",
} as const;

/** Ključ naziva svake ponuđene boje, za čitač ekrana. */
export const COLOR_NAME = {
  "#000000": "black",
  "#1c1917": "almostBlack",
  "#1f2937": "anthracite",
  "#374151": "darkGray",
  "#6b7280": "gray",
  "#f9fafb": "lightGray",
  "#ffffff": "white",
  "#1d6491": "brandBlue",
  "#2563eb": "blue",
  "#1e3a5f": "darkBlue",
  "#eff6ff": "lightBlue",
  "#0891b2": "cyan",
  "#4f46e5": "indigo",
  "#1e1b4b": "darkIndigo",
  "#eef2ff": "lightIndigo",
  "#7c3aed": "purple",
  "#faf5ff": "lightPurple",
  "#db2777": "pink",
  "#fdf2f8": "lightPink",
  "#e31b23": "brandRed",
  "#dc2626": "red",
  "#ea580c": "orange",
  "#fff7ed": "lightOrange",
  "#d97706": "amber",
  "#8a5a00": "brown",
  "#16a34a": "green",
  "#14532d": "darkGreen",
  "#f0fdf4": "lightGreen",
} as const;
type PaletteColor = keyof typeof COLOR_NAME;

/** Ponuđene boje; ispod njih se bira bilo koja druga. Prve su iz dizajna, ostale iz starog editora. */
export const COLOR_PALETTE = {
  accent: [
    "#1d6491", "#8a5a00", "#e31b23", "#16a34a", "#2563eb", "#d97706",
    "#7c3aed", "#0891b2", "#db2777", "#374151", "#ffffff",
  ],
  buttonText: ["#ffffff", "#1f2937", "#e31b23", "#16a34a", "#2563eb"],
  statBackground: [
    "#eef2ff", "#eff6ff", "#f0fdf4", "#fff7ed", "#faf5ff", "#fdf2f8",
    "#f9fafb", "#ffffff", "#1e1b4b", "#1e3a5f", "#14532d", "#1c1917",
  ],
  statText: [
    "#1d6491", "#1f2937", "#6b7280", "#ffffff", "#4f46e5",
    "#2563eb", "#16a34a", "#d97706", "#e31b23", "#7c3aed",
  ],
  text: [
    "#000000", "#374151", "#6b7280", "#ffffff", "#dc2626", "#ea580c",
    "#d97706", "#16a34a", "#2563eb", "#7c3aed", "#db2777", "#0891b2",
  ],
} as const satisfies Record<string, readonly PaletteColor[]>;
export type ColorPalette = keyof typeof COLOR_PALETTE;
