/** Oblik pravnog dokumenta (uslovi, privatnost): tekst je u katalogu, izgled u komponenti. */
export const LEGAL_BLOCK = {
  SUBHEADING: "subheading",
  PARAGRAPH: "paragraph",
  LIST: "list",
} as const;

export interface LegalText {
  /** Podebljan početak, npr. „Email:“. */
  label?: string;
  text?: string;
  link?: { text: string; href: string };
}

export type LegalBlock =
  | { kind: typeof LEGAL_BLOCK.SUBHEADING; text: string }
  | { kind: typeof LEGAL_BLOCK.PARAGRAPH; content: LegalText }
  | { kind: typeof LEGAL_BLOCK.LIST; items: LegalText[] };

export interface LegalDocument {
  title: string;
  effectiveDate: string;
  sections: { heading: string; blocks: LegalBlock[] }[];
  closing?: string;
}
