/** Nazivi iz kataloga prava; ključevi su isti kao u `shared/access/catalog.ts`. */
export const access = {
  module: {
    administracija: "Administracija",
  },
  group: {
    "uloge-prava": "Uloge i prava",
  },
  screen: {
    korisnici: "Korisnici",
    paketi: "Paketi",
    "osobe-banke": "Osobe i banke",
    "osobe-ekrani": "Osobe i ekrani",
  },
  action: {
    korisnici: { pregled: "Pregled", suspenduj: "Suspenzija i aktivacija" },
    paketi: { pregled: "Pregled", uredi: "Uređivanje" },
    "osobe-banke": { pregled: "Pregled" },
    "osobe-ekrani": { pregled: "Pregled", dodijeli: "Dodjela pristupa" },
  },
  picker: {
    title: "Ekrani i akcije",
    actionCount: "Akcija: {{count}}",
    empty: "Još nema ekrana koji se mogu dodijeliti.",
    fromPackage: "Iz paketa",
    individual: "Pojedinačno",
    noAccess: "Nema pristupa",
  },
};
