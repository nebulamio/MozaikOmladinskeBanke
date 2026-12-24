import type { access as bsAccess } from "../bs/access";

export const access: typeof bsAccess = {
  module: {
    "omladinske-banke": "Youth banks",
    sadrzaj: "Content",
    administracija: "Administration",
  },
  group: {
    "uloge-prava": "Roles and rights",
    obavijesti: "Notification centre",
  },
  screen: {
    banke: "Banks",
    "banke-ljudi": "People",
    korisnici: "Users",
    paketi: "Packages",
    "osobe-banke": "People and banks",
    "osobe-ekrani": "People and screens",
    "sabloni-obavijesti": "Notification templates",
    "dnevnik-slanja": "Sending log",
    "javne-stranice": "Public pages",
    "pravne-stranice": "Legal pages",
    podrska: "Support",
  },
  action: {
    banke: {
      pregled: "View all banks, their years, budgets and teams",
      kreiraj: "Add a new bank to the system",
      uredi: "Change basic bank details (place, OB ID, status, address)",
      "dodaj-godinu": "Add a new year to an existing bank",
      "uredi-godinu": "Change the details of one year (protocols, grants, budget)",
    },
    "banke-ljudi": {
      pregled: "View people in bank teams",
      dodijeli: "Add people to a bank team and remove them from it",
    },
    korisnici: { pregled: "View", suspenduj: "Suspend and activate" },
    paketi: { pregled: "View", uredi: "Edit" },
    "osobe-banke": { pregled: "View", dodijeli: "Assign banks" },
    "osobe-ekrani": { pregled: "View", dodijeli: "Assign access" },
    "sabloni-obavijesti": { pregled: "View email templates", uredi: "Change the subject and text of templates" },
    "dnevnik-slanja": { pregled: "View sent and failed emails" },
    "javne-stranice": { uredi: "Edit the content of public pages" },
    "pravne-stranice": { uredi: "Edit legal pages (terms, privacy, payment security)" },
    podrska: {
      pregled: "View messages from the “Contact us” form, with images, notes and history",
      "promijeni-status": "Mark a ticket as resolved and reopen it",
      "promijeni-prioritet": "Change ticket priority",
      dodijeli: "Assign a ticket to anyone on this screen and remove the assignment",
      preuzmi: "Take a ticket (assign it to yourself)",
      "uredi-napomene": "Edit internal notes",
    },
  },
  picker: {
    title: "Screens and actions",
    actionCount: "Actions: {{count}}",
    empty: "There are no screens that can be assigned yet.",
    fromPackage: "From a package",
    individual: "Individual",
    noAccess: "No access",
  },
};
