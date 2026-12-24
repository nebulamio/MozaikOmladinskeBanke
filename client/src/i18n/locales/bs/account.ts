import { SETTINGS_SECTION, type SettingsSection } from "../../../app/clientRoutes.const";

export const account = {
  profile: {
    edit: "Uredi profil",
  },
  sections: "Dijelovi postavki",
  tabTitle: "{{section}} - {{page}}",
  section: {
    [SETTINGS_SECTION.PROFILE]: "Profil",
    [SETTINGS_SECTION.SECURITY]: "Sigurnost",
    [SETTINGS_SECTION.PRIVACY]: "Privatnost i podaci",
    [SETTINGS_SECTION.ACCOUNT]: "Račun",
  } satisfies Record<SettingsSection, string>,
  profileForm: {
    emailLocked: "Email se ne može promijeniti, jer se njime prijavljuješ.",
    submit: "Sačuvaj",
    saved: "Podaci su sačuvani.",
  },
  password: {
    current: "Trenutna lozinka",
    submit: "Promijeni lozinku",
    changed: "Lozinka je promijenjena. Ostali uređaji su odjavljeni.",
  },
  privacy: {
    title: "Tvoja prava i zaštita podataka",
    text: "Tvoja privatnost je zaštićena. U bilo kom trenutku možeš povući pristanak, zatražiti izvoz ili brisanje podataka. Kontakt je u Politici privatnosti.",
    privacyPolicy: "Politika privatnosti",
    termsOfUse: "Uslovi korištenja",
  },
  deactivate: {
    title: "Deaktivacija računa",
    text: "Odjavljuješ se sa svih uređaja i ne možeš se prijaviti dok system admin ne aktivira račun. Tvoji podaci ostaju sačuvani.",
    action: "Deaktiviraj račun",
    password: "Potvrdi lozinkom",
    done: "Račun je deaktiviran i odjavljen sa svih uređaja.",
  },
};
