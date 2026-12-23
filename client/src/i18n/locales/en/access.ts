import type { access as bsAccess } from "../bs/access";

export const access: typeof bsAccess = {
  module: {
    administracija: "Administration",
  },
  group: {
    "uloge-prava": "Roles and rights",
  },
  screen: {
    korisnici: "Users",
    paketi: "Packages",
    "osobe-banke": "People and banks",
    "osobe-ekrani": "People and screens",
  },
  action: {
    korisnici: { pregled: "View", suspenduj: "Suspend and activate" },
    paketi: { pregled: "View", uredi: "Edit" },
    "osobe-banke": { pregled: "View" },
    "osobe-ekrani": { pregled: "View", dodijeli: "Assign access" },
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
