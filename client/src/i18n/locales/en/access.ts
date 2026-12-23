import type { access as bsAccess } from "../bs/access";

export const access: typeof bsAccess = {
  navigation: "Screens",
  module: {
    administracija: "Administration",
  },
  screen: {
    korisnici: "Users",
    paketi: "Packages",
    "osobe-ekrani": "People and screens",
  },
  action: {
    korisnici: { pregled: "View", suspenduj: "Suspend and activate" },
    paketi: { pregled: "View", uredi: "Edit" },
    "osobe-ekrani": { pregled: "View", dodijeli: "Assign access" },
  },
};
