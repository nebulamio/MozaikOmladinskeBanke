import type { access as bsAccess } from "../bs/access";

export const access: typeof bsAccess = {
  module: {
    "omladinske-banke": "Youth banks",
    sadrzaj: "Content",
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
    "javne-stranice": "Public pages",
    "pravne-stranice": "Legal pages",
  },
  action: {
    banke: { pregled: "View", kreiraj: "New bank", uredi: "Edit", "dodaj-godinu": "New year", "uredi-godinu": "Edit year" },
    "banke-ljudi": { pregled: "View", dodijeli: "Add to and remove from a team" },
    korisnici: { pregled: "View", suspenduj: "Suspend and activate" },
    paketi: { pregled: "View", uredi: "Edit" },
    "osobe-banke": { pregled: "View" },
    "osobe-ekrani": { pregled: "View", dodijeli: "Assign access" },
    "javne-stranice": { uredi: "Edit" },
    "pravne-stranice": { uredi: "Edit" },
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
