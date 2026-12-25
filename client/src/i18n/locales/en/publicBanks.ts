import { BANK_LIST_TEXTS } from "@shared/i18n/bankListTexts";
import type { publicBanks as bs } from "../bs/publicBanks";

export const publicBanks: typeof bs = {
  title: BANK_LIST_TEXTS.en.title,
  lead: BANK_LIST_TEXTS.en.lead,
  search: "Search banks",
  status: {
    label: "Bank status",
    active: "Active",
    inactive: "Inactive",
  },
  noResults: "No search results",
  empty: "No banks available",
  edit: "Edit bank",
  year: "Year",
  noYears: "The bank has no data for the current or earlier years yet.",
  yearData: "Data for {{year}}",
  notEntered: "not entered",
  description: "Description",
  stat: {
    team: "Board members",
    budget: "Approved budget",
  },
  team: {
    title: "Members of the executive and programme team",
    empty: "There are no team members for {{year}}.",
  },
  grants: {
    title: "Orange and blue grants",
    orange: "Orange grants",
    blue: "Blue grants",
    skills: "Skills development budget",
    total: "Total",
    plannedCount: "Planned",
    plannedBudget: "Planned budget",
    source: { oog: "OOG ({{percent}}%)", fm: "FM ({{percent}}%)" },
    totalCount: "Planned grants",
    totalBudget: "Total planned",
  },
};
