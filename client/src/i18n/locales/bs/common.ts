export const common = {
  nav: {
    signIn: "Prijava",
    menu: "Meni",
    screens: "Ekrani",
    home: "Početna",
    mainRole: "Glavna uloga",
    systemAdmin: "System admin",
    collapse: "Skupi meni",
    expand: "Proširi meni",
    account: "Moj račun: {{name}}",
  },
  field: {
    required: "obavezno",
    selectDay: "Dan",
    selectMonth: "Mjesec",
    selectYear: "Godina",
  },
  // Chrome nema bosanske nazive mjeseci u `Intl` (vraća „M12“), pa su u katalogu.
  month: {
    "01": "januar",
    "02": "februar",
    "03": "mart",
    "04": "april",
    "05": "maj",
    "06": "juni",
    "07": "juli",
    "08": "august",
    "09": "septembar",
    "10": "oktobar",
    "11": "novembar",
    "12": "decembar",
  },
  password: {
    show: "Prikaži lozinku",
    hide: "Sakrij lozinku",
  },
  code: {
    digit: "Cifra {{position}} od {{total}}",
  },
  link: {
    newTab: "otvara se u novoj kartici",
  },
  state: {
    loading: "Učitavanje…",
  },
  dialog: {
    close: "Zatvori",
    cancel: "Odustani",
    save: "Sačuvaj",
  },
  list: {
    from: "Od",
    to: "Do",
    dateRangeReversed: "Datum „Od“ je poslije datuma „Do“.",
    none: "Nema",
    empty: "Nema rezultata.",
    range: "{{from}}–{{to}} od {{total}}",
    pages: "Stranice",
    previous: "Prethodna",
    next: "Sljedeća",
    page: "Stranica {{page}} od {{pageCount}}",
  },
  format: {
    date: "{{day}}. {{month}}. {{year}}.",
  },
  noAccess: {
    title: "Nemaš pristup",
    text: "Za ovaj ekran nemaš pravo. Obrati se administraciji.",
  },
  home: {
    welcome: "Dobro došli, {{name}}",
    activeUsers: "Aktivni računi",
    newUsers: "Nove registracije u zadnjih {{days}} dana",
    noScreens: "Još nemaš dodijeljen nijedan ekran.",
  },
  error: {
    network: "Nema veze sa serverom. Provjeri internet i pokušaj ponovo.",
    retry: "Pokušaj ponovo",
  },
  notFound: {
    title: "Stranica ne postoji",
    home: "Idi na početnu",
  },
};
