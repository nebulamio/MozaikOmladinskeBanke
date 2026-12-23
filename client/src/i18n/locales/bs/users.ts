import { ACCOUNT_STATE, GENDER, type AccountState, type Gender } from "@shared/constants/user.const";

export const users = {
  field: {
    person: "Osoba",
    id: "ID",
    state: "Stanje računa",
    packages: "Paketi",
    createdAt: "Datum registracije",
    actions: "Radnje",
    email: "Email",
    lastLoginAt: "Zadnja prijava",
    phone: "Broj telefona",
    city: "Grad",
    birthDate: "Datum rođenja",
    gender: "Spol",
  },
  filter: {
    search: "Traži po imenu ili emailu",
    allStates: "Sva stanja",
    package: "Paket",
    allPackages: "Svi paketi",
  },
  state: {
    [ACCOUNT_STATE.ACTIVE]: "Aktivan",
    [ACCOUNT_STATE.SUSPENDED]: "Suspendovan",
    [ACCOUNT_STATE.UNVERIFIED]: "Nepotvrđen email",
  } satisfies Record<AccountState, string>,
  gender: {
    [GENDER.FEMALE]: "Ženski",
    [GENDER.MALE]: "Muški",
    [GENDER.OTHER]: "Ostalo",
  } satisfies Record<Gender, string>,
  neverSignedIn: "Još nema prijave",
  view: "Pregled: {{name}}",
  suspend: {
    action: "Suspenduj račun",
    title: "Suspenzija računa",
    text: "{{name}}: osoba se odmah odjavljuje sa svih uređaja i ne može se prijaviti dok se račun ne aktivira.",
    done: "Račun je suspendovan.",
  },
  activate: {
    action: "Aktiviraj račun",
    title: "Aktivacija računa",
    text: "{{name}}: osoba se ponovo može prijaviti, s istim paketima i pravima kao prije suspenzije.",
    done: "Račun je aktiviran.",
  },
};
