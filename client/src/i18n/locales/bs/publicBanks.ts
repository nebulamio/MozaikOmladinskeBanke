import { BANK_LIST_TEXTS } from "@shared/i18n/bankListTexts";

/** Javna lista banaka i javna stranica banke. Ključevi vrste granta su vrijednosti `GRANT_TYPE`. */
export const publicBanks = {
  title: BANK_LIST_TEXTS.bs.title,
  lead: BANK_LIST_TEXTS.bs.lead,
  search: "Pretraži banke",
  status: {
    label: "Status banke",
    active: "Aktivna",
    inactive: "Neaktivna",
  },
  noResults: "Nema rezultata pretrage",
  empty: "Nema dostupnih banaka",
  edit: "Uredi banku",
  year: "Godina",
  noYears: "Banka još nema podatke za tekuću ni za ranije godine.",
  yearData: "Podaci za {{year}}. godinu",
  notEntered: "nije uneseno",
  description: "Opis",
  stat: {
    team: "Članovi i članice odbora",
    budget: "Odobreni budžet",
  },
  team: {
    title: "Članovi i članice izvršnog i programskog tima",
    empty: "Nema članova i članica tima za {{year}}. godinu.",
  },
  grants: {
    title: "Narandžasti i plavi grantovi",
    orange: "Narandžasti grantovi",
    blue: "Plavi grantovi",
    skills: "Budžet za razvoj vještina",
    total: "Ukupno",
    plannedCount: "Planirano",
    plannedBudget: "Planirani budžet",
    source: { oog: "OOG ({{percent}}%)", fm: "FM ({{percent}}%)" },
    totalCount: "Planirano grantova",
    totalBudget: "Ukupno planirano",
  },
};
