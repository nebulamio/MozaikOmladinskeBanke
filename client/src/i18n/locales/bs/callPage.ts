/** Javna stranica jednog poziva. Ključevi statusa i vrste granta su vrijednosti `CALL_STATUS` i `GRANT_TYPE`. */
export const callPage = {
  status: {
    scheduled: "Zakazano",
    open: "Aktivan poziv",
    closed: "Zatvoreno",
  },
  grantType: {
    orange: "Narandžasti grant",
    blue: "Plavi grant",
  },
  /** Tekst dugmeta za prijavu dok osoba koja uređuje ne upiše svoj. */
  apply: "Prijavi se SADA",
  deadline: {
    scheduled: "Prijave počinju: {{date}}",
    open: "Poziv završava: {{date}}",
    closed: "Poziv zatvoren: {{date}}",
  },
  /** Brojke koje važe dok osoba koja uređuje ne upiše svoje. */
  stat: {
    budget: { orange: "KM budžet", blue: "KM" },
    banks_one: "banka",
    banks_few: "banke",
    banks_other: "banaka",
    years: "godina",
    ageRange: "{{min}}-{{max}}",
    ageFrom: "{{min}}+",
  },
  stats: {
    title: "Brojke",
    show: "Prikaži brojke",
  },
  locked: {
    text: "Iz podataka poziva",
    edit: "Uredi poziv",
  },
  banks: {
    // Tekst iz starog sistema, doslovno; plavi poziv ima svoj naslov i duži uvod.
    title: {
      orange: "Pronađi svoju omladinsku banku",
      blue: "Odaberi Omladinsku banku",
    },
    lead: {
      orange: "Odaberi omladinsku banku u kojoj je poziv otvoren i apliciraj za narandžasti grant",
      blue: "Svaka Omladinska banka ima svoj budžet, iznos po jednom biznisu te dob aplikanta, vrstu biznisa i godine poslovanja. Pronađi ispod svoju Omladinsku banku i saznaj koliko finansijske podrške ti je dostupno. Za više detalja, u gornjem desnom uglu otvori meni, odaberi „Upravljačka zona“, zatim u okviru „Moje aplikacije“ klikni na „Kampus“ i pronađi sekciju „Preduzetnici“.",
    },
    search: "Pretraži banku",
    found: "Pronađeno banaka: {{shown}} od {{total}}",
    none: "Nema banke s tim nazivom.",
    budget: {
      orange: "Dostupan budžet za narandžasti grant",
      blue: "Dostupan budžet za plavi grant",
    },
    inactive: "Poziv nije aktivan",
  },
  help: {
    title: "Trebaš pomoć?",
    show: "Prikaži dio „Trebaš pomoć?“",
    support: {
      title: "Tehnička podrška",
      text: "Ako imaš tehničkih smetnji, kontaktiraj našu podršku",
      button: "Kontaktiraj nas",
    },
    application: {
      title: "Aplikacija",
      text: "Za dodatna pitanja o grantu, na raspolaganju su ti izvršni i programski timovi Omladinskih banaka",
      button: "Pronađi ih u njihovim bankama",
    },
  },
  footer: {
    title: "Logotipi partnera i tekst na dnu",
    label: "Partneri",
    imageAlt: "Logotipi partnera",
    desktop: "Računar",
    tablet: "Tablet",
    mobile: "Mobitel",
    noImage: "Bez slike",
    usesDesktop: "Bez slike; prikazuje se slika za računar",
    removeImage: "Ukloni sliku",
    imageRemoved: "Slika je uklonjena.",
    text: "Tekst ispod logotipa",
  },
};
