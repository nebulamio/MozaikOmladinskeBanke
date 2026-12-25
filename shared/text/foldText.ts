/** Tekst za poređenje bez razlike u velikim slovima i kvačicama; „đ“ nema rastavljen oblik, pa se mijenja posebno. */
export const foldText = (text: string): string =>
  text.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").replaceAll("đ", "d");
