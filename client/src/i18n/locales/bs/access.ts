/** Nazivi iz kataloga prava; ključevi su isti kao u `shared/access/catalog.ts`. */
export const access = {
  module: {
    "omladinske-banke": "Omladinske banke",
    sadrzaj: "Sadržaj",
    "notifikacijski-centar": "Notifikacijski centar",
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
    "sabloni-obavijesti": "Šabloni obavijesti",
    "dnevnik-slanja": "Dnevnik slanja",
    "javne-stranice": "Javne stranice",
    "pravne-stranice": "Pravne stranice",
  },
  action: {
    banke: {
      pregled: "Pregled svih banaka, njihovih godina, budžeta i timova",
      kreiraj: "Dodavanje nove banke u sistem",
      uredi: "Izmjena osnovnih podataka banke (mjesto, OB ID, status, adresa)",
      "dodaj-godinu": "Dodavanje nove godine postojećoj banci",
      "uredi-godinu": "Izmjena podataka jedne godine (protokoli, grantovi, budžet)",
    },
    "banke-ljudi": {
      pregled: "Pregled osoba u timovima banaka",
      dodijeli: "Dodavanje osoba u tim banke i uklanjanje iz tima",
    },
    korisnici: { pregled: "Pregled", suspenduj: "Suspenzija i aktivacija" },
    paketi: { pregled: "Pregled", uredi: "Uređivanje" },
    "osobe-banke": { pregled: "Pregled", dodijeli: "Dodjela banaka" },
    "osobe-ekrani": { pregled: "Pregled", dodijeli: "Dodjela pristupa" },
    "sabloni-obavijesti": { pregled: "Pregled šablona emailova", uredi: "Izmjena naslova i teksta emailova koje sistem šalje" },
    "dnevnik-slanja": { pregled: "Pregled poslanih i neuspjelih emailova, s imenima i adresama primalaca" },
    "javne-stranice": { uredi: "Uređivanje sadržaja javnih stranica" },
    "pravne-stranice": { uredi: "Uređivanje pravnih stranica (uslovi, privatnost, sigurnost plaćanja)" },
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
