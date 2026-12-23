import type { LandingContent } from "@shared/validation/pageContent.schema";
import { CLIENT_ROUTE } from "../../../app/clientRoutes.const";

/** Tekst početne stranice iz starog sistema (`/ob`); važi dok je neko u editoru ne sačuva. */
const landing: LandingContent = {
  hero: {
    title: "Razvijaj vještine budućnosti kroz doprinos zajednici ili razvoj inovativnog biznisa",
    subtitle:
      "Bilo da vodiš projekat ili razvijaš vlastiti biznis, tvoj rad i rezultati će biti vidljivi, a vještine verifikovane",
    button: { label: "Počni skills journey", link: CLIENT_ROUTE.SIGN_IN },
    statsTitle: "Mozaik omladinske banke kroz brojke:",
    stats: [
      { value: "6.000+", label: "Realizovanih projekata" },
      { value: "550+", label: "Podržanih biznisa" },
      { value: "88.000+", label: "Volontera i volonterki" },
    ],
  },
  why: {
    title: "ZAŠTO Mozaik Omladinske banke?",
    description:
      "Nemaš namjeru da sjediš i čekaš 'bolje sutra' ili budeš još jedan 'mozak' koji odlazi u potragu za boljim uslovima života. Umjesto toga, preuzimaš odgovornost, pokrećeš inicijativu i stvaraš konkretnu vrijednost za sebe i svoju zajednicu",
    cards: [
      { title: "Razvijaš vještine budućnosti (soft skills i hard skills)", description: "" },
      { title: "Kreiraš pozitivne promjene u lokalnoj sredini i/ili razvijaš inovativan biznis", description: "" },
      { title: "Stičeš praktično iskustvo i praviš značajan karijerni iskorak", description: "" },
    ],
  },
  how: {
    title: "KAKO te podržavamo?",
    description:
      "Od 2008. godine realizujemo društveno-odgovorne projekte i podržavamo razvoj biznisa širom BiH. Na temelju tog iskustva, izgradili smo provjeren i sveobuhvatan sistem koji ti osigurava maksimalnu pomoć i podršku",
    cards: [
      { title: "Narandžasti grant do 3.000 KM", description: "" },
      { title: "Plavi grant do 10.000 KM", description: "" },
      { title: "Edukacije, mentorstvo i umrežavanje", description: "" },
    ],
  },
  what: {
    title: "ŠTA dobijaš?",
    description:
      "Dobijaš priliku da razvijaš sebe, svoju zajednicu i/ili biznis i napraviš iskorak koji će biti game-changer u tvojoj karijeri",
    cards: [
      { title: "Razvijaš i verifikuješ vještine budućnosti kroz doprinos u svojoj zajednici", description: "" },
      { title: "Razvijaš preduzetničke vještine i pokrećeš ili dodatno razvijaš svoj inovativni biznis", description: "" },
      { title: "Dobijaš reputaciju i prepoznatljivost koja te ističe u poslovnom svijetu", description: "" },
    ],
  },
  callToAction: {
    title: "Počnite vašu skills journey",
    description: "Ne čekajte više. Vaš razvoj počinje danas kroz praktične projekte.",
    button: { label: "Počni odmah", link: CLIENT_ROUTE.SIGN_IN },
  },
};

export const publicPages = {
  page: {
    landing: "Početna stranica za posjetioce",
  },
  editor: {
    title: "Uređivanje stranice",
    edit: "Uredi stranicu",
    saved: "Stranica je sačuvana.",
    leaveTitle: "Nesačuvane izmjene",
    leaveText: "Ako odustaneš, izmjene na stranici se gube.",
    leaveConfirm: "Odbaci izmjene",
  },
  /** Nazivi cjelina za čitač ekrana. */
  section: {
    hero: "Uvod",
    why: "Zašto",
    how: "Kako",
    what: "Šta",
    callToAction: "Poziv na početak",
  },
  field: {
    title: "Naslov",
    subtitle: "Podnaslov",
    statsTitle: "Naslov iznad brojki",
    statValue: "Broj {{number}}",
    statLabel: "Opis broja {{number}}",
    sectionTitle: "Naslov cjeline",
    sectionDescription: "Opis cjeline",
    cardTitle: "Naslov kartice {{number}}",
    cardDescription: "Opis kartice {{number}}",
    buttonLabel: "Tekst dugmeta",
    buttonLink: "Link dugmeta",
  },
  landing,
};
