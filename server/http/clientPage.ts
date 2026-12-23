import type { Response } from "express";
import { getPageHead } from "../modules/public-pages/head/pageHead.service";

/** Mjesto u client/index.html na koje dolaze naslov, opis i ostale oznake stranice. */
const HEAD_PLACEHOLDER = "<!--page-head-->";

/** Šalje index.html klijenta s oznakama za traženu adresu. */
export async function sendClientPage(res: Response, template: string, path: string): Promise<void> {
  if (!template.includes(HEAD_PLACEHOLDER)) throw new Error(`client/index.html is missing ${HEAD_PLACEHOLDER}`);
  const head = await getPageHead(path);
  // Funkcija, jer bi `$&` u tekstu stranice bio naredba za zamjenu.
  const html = template.replace(HEAD_PLACEHOLDER, () => head);
  // Oznake se mijenjaju kad i sadržaj, pa browser svaki put pita da li je kopija još ispravna.
  res.set("Cache-Control", "no-cache").type("html").send(html);
}
