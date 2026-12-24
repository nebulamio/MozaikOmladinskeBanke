import type { access as bsAccess } from "../bs/access";

export const access: typeof bsAccess = {
  module: {
    "omladinske-banke": "Youth banks",
    sadrzaj: "Content",
    "notifikacijski-centar": "Notification centre",
    administracija: "Administration",
  },
  group: {
    "uloge-prava": "Roles and rights",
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
    korisnici: {
      pregled: "View people, their data and access history",
      kreiraj: "Create an account for a new person",
      uredi: "Edit a person's name, email and personal data",
      suspenduj: "Suspend and activate",
      "reset-lozinke": "Send a link for a new password",
      obrisi: "Delete an account and anonymise its data",
    },
    paketi: { pregled: "View", uredi: "Edit" },
    "osobe-banke": { pregled: "View", dodijeli: "Assign banks" },
    "osobe-ekrani": { pregled: "View", dodijeli: "Assign access" },
    "sabloni-obavijesti": { pregled: "View email templates", uredi: "Change the subject and text of emails the system sends" },
    "dnevnik-slanja": { pregled: "View sent and failed emails, with recipient names and addresses" },
    "javne-stranice": { uredi: "Edit the content of public pages" },
    "pravne-stranice": { uredi: "Edit legal pages (terms, privacy, payment security)" },
  },
  picker: {
    title: "Screens and actions",
    actionCount: "Actions: {{count}}",
    empty: "There are no screens that can be assigned yet.",
    roleEmpty: "A role package accepts only actions that apply per bank and year. There are no such actions yet.",
    fromPackage: "From a package",
    individual: "Individual",
    noAccess: "No access",
  },
};
