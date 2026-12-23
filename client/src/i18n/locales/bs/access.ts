/** Nazivi iz kataloga prava; ključevi su isti kao u `shared/access/catalog.ts`. */
export const access = {
  module: {
    "omladinske-banke": "Omladinske banke",
    sadrzaj: "Sadržaj",
    administracija: "Administracija",
  },
  group: {
    "uloge-prava": "Uloge i prava",
  },
  screen: {
    banke: "Banke",
    "banke-ljudi": "Ljudi",
    korisnici: "Korisnici",
    paketi: "Paketi",
    "osobe-banke": "Osobe i banke",
    "osobe-ekrani": "Osobe i ekrani",
    "javne-stranice": "Javne stranice",
    "pravne-stranice": "Pravne stranice",
  },
  action: {
    banke: { pregled: "Pregled", kreiraj: "Nova banka", uredi: "Uređivanje", "dodaj-godinu": "Nova godina", "uredi-godinu": "Uređivanje godine" },
    "banke-ljudi": { pregled: "Pregled", dodijeli: "Dodavanje u tim i uklanjanje" },
    korisnici: { pregled: "Pregled", suspenduj: "Suspenzija i aktivacija" },
    paketi: { pregled: "Pregled", uredi: "Uređivanje" },
    "osobe-banke": { pregled: "Pregled" },
    "osobe-ekrani": { pregled: "Pregled", dodijeli: "Dodjela pristupa" },
    "javne-stranice": { uredi: "Uređivanje" },
    "pravne-stranice": { uredi: "Uređivanje" },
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
