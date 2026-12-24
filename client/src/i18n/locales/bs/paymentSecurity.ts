import { CONTENT_ICON, ICON_POSITION } from "@shared/constants/pageBlock.const";
import type { PageCard } from "@shared/validation/pageBlock.schema";
import type { BlockPageContent, InitialContent } from "@shared/validation/pageContent.schema";
import { createCard } from "../../../modules/public-pages/content/createCard";
import { BANK_LOGOS_AFTER_BLOCK_ID } from "../../../modules/legal/legalPages.const";
import { paragraph, toCardsBlock, toSubheadingBlock, toTextBlock, toTitleBlock } from "../../../modules/legal/legalToBlocks";
import { LEGAL_BLOCK, type LegalBlock } from "../../legalDocument";

/** Boje ikona kao u starom sistemu. */
const ICON_COLOR = { GREEN: "#16a34a", BLUE: "#2563eb" } as const;

const paragraphs = (...texts: string[]): LegalBlock[] => texts.map(paragraph);

const card = (icon: string, iconColor: string, title: string, description: string): PageCard => ({
  ...createCard(icon, title),
  iconColor,
  iconPosition: ICON_POSITION.INLINE,
  description,
});

// Tekst je prenesen iz stare aplikacije bez izmjena; mijenja ga samo Fondacija Mozaik.
export const paymentSecurity: InitialContent<BlockPageContent> = {
  blocks: [
    toTitleBlock("title", "Sigurnost plaćanja"),
    toTextBlock("intro", paragraphs("Informacije o sigurnosti transakcija i zaštiti podataka")),
    toSubheadingBlock("about", "O Fondaciji Mozaik"),
    toTextBlock(
      "about-text",
      paragraphs(
        "Fondacija Mozaik savjesno rukuje svim donacijama i redovno informiše donatore i javnost o distribuiranim grantovima, bilo da se radi o podršci postojećim fondovima, uspostavljanju novih fondova ili podršci našem radu.",
        "Kod nas nema skrivenih troškova. Grupnim finansiranjem možete obezbijediti podršku za svoje ideje mnogo brže i više nego tradicionalnim fundraisingom.",
        "Prilikom vođenja vaše kampanje, možete se osloniti na nas za podršku i sve vrste stručnih savjeta.",
        "Sve informacije se redovno objavljuju u našim redovnim godišnjim izvještajima i podliježu nezavisnoj finansijskoj revizorskoj kontroli na godišnjem nivou.",
      ),
    ),
    toSubheadingBlock("transparency", "Transparentnost"),
    toTextBlock(
      "transparency-text",
      paragraphs(
        "Kako bi proces donošenja odluka bio transparentan i kako bi odgovorio na potrebe i probleme građana, Fondacija Mozaik je uključila građane u odlučivanje unutar nezavisnih komisija za dodjelu grantova imenovane od strane Upravnog odbora. Članovi komisija su volonteri, građani različitih zanimanja, profesija, uzrasta i spola koji dobrovoljno sudjeluju u donošenju odluka i odlučivanju u dodjeli sredstava.",
        "Fondacija Mozaik već 15 godina razvija programe podrške organizacijama civilnog društva, pokreće posebne inicijative i projekte, te razvija filantropiju i pruža usluge donatorima.",
      ),
    ),
    toSubheadingBlock(BANK_LOGOS_AFTER_BLOCK_ID, "Sigurnost online plaćanja"),
    toTextBlock(
      "online-payment-text",
      paragraphs(
        "Monri Payment Gateway garantuje sigurnost on-line plaćanja zahvaljujući primjeni sigurnosnih standarda propisanih Visa i MasterCard pravilima.",
        "Autorizacija i naplata kreditnih kartica obavlja se posredstvom WebPay servisa za autorizaciju i naplatu kartica u realnom vremenu.",
        "WebPay servis je usluga Monri Payment Gateway-a koja omogućava elektronsku trgovinu uz prihvat MasterCard i Visa kartica prema najvišim svjetskim standardima sigurnosti.",
      ),
    ),
    toCardsBlock("online-payment-cards", [
      card(
        CONTENT_ICON.SHIELD,
        ICON_COLOR.GREEN,
        "SSL Enkripcija",
        "Tajnost Vaših podataka zaštićena je i osigurana upotrebom SSL enkripcije sa 128-bitnom enkripcijom podataka.",
      ),
      card(
        CONTENT_ICON.CREDIT_CARD,
        ICON_COLOR.BLUE,
        "PCI DSS Certifikat",
        "Monri Payment Gateway je certificiran prema PCI DSS Level 1 sigurnosnom standardu propisanom Visa i MasterCard pravilima.",
      ),
    ]),
    toSubheadingBlock("data-protection", "Zaštita podataka"),
    toTextBlock("data-protection-text", [
      {
        kind: LEGAL_BLOCK.LIST,
        items: [
          { text: "WebPay servis i finansijske ustanove razmjenjuju podatke upotrebom privatne mreže (VPN)" },
          { text: "Platforma ne pohranjuje brojeve kreditnih kartica" },
          { text: "Brojevi kartica nisu dostupni neovlaštenim osobama" },
          { text: "Svi trgovci moraju ispuniti sigurnosne kriterijume Monri Payment Gateway-a" },
        ],
      },
    ]),
  ],
};
