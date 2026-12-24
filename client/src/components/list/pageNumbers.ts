/** Brojevi stranica koji se nude: prva, zadnja i one oko trenutne; `null` je preskočeni dio. */
export function pageNumbers(page: number, pageCount: number): (number | null)[] {
  const shown = [1, page - 1, page, page + 1, pageCount].filter((number) => number >= 1 && number <= pageCount);
  const unique = [...new Set(shown)].sort((a, b) => a - b);
  return unique.flatMap((number, index) => {
    const previous = unique[index - 1];
    return previous !== undefined && number - previous > 1 ? [null, number] : [number];
  });
}
