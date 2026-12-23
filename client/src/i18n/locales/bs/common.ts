export const common = {
  nav: {
    signIn: "Prijava",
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
  error: {
    network: "Nema veze sa serverom. Provjeri internet i pokušaj ponovo.",
    retry: "Pokušaj ponovo",
  },
  notFound: {
    title: "Stranica ne postoji",
    home: "Idi na početnu",
  },
};
