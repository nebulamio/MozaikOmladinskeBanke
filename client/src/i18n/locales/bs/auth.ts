import { PASSWORD_RULE, type PasswordRule } from "@shared/constants/password.const";
import { GENDER, SOCIAL_CATEGORY, type Gender, type SocialCategory } from "@shared/constants/user.const";

export const auth = {
  /** Na ploči uz formu. Odvojeno od naslova landinga, koji se mijenja u editoru. */
  slogan: "Razvijaj vještine budućnosti kroz doprinos zajednici ili razvoj inovativnog biznisa",
  switch: {
    label: "Prijava ili registracija",
    signIn: "Prijava",
    register: "Registracija",
  },
  field: {
    firstName: "Ime",
    lastName: "Prezime",
    email: "Email",
    password: "Lozinka",
    newPassword: "Nova lozinka",
    passwordConfirmation: "Potvrdi lozinku",
    phone: "Broj telefona",
    phonePlaceholder: "+387 61 234 567",
    city: "Grad",
    birthDate: "Datum rođenja",
    gender: "Spol",
    socialCategories: "Da li pripadaš nekoj od navedenih grupa?",
    socialCategoriesHint:
      "Podaci su povjerljivi i dostupni samo Fondaciji Mozaik na uvid te nam pomažu da aktivnosti budu pristupačne i podržavajuće za sve učesnike i učesnice.",
    code: "Kod iz emaila",
  },
  gender: {
    [GENDER.FEMALE]: "Ženski",
    [GENDER.MALE]: "Muški",
    [GENDER.OTHER]: "Ostalo",
  } satisfies Record<Gender, string>,
  socialCategory: {
    [SOCIAL_CATEGORY.DISABILITY]: "Osoba sam sa invaliditetom",
    [SOCIAL_CATEGORY.ETHNIC_MINORITY]: "Pripadnik ili pripadnica nacionalne/etničke manjine",
    [SOCIAL_CATEGORY.RURAL_AREA]: "Živim u ruralnom ili udaljenom području",
    [SOCIAL_CATEGORY.LOW_SOCIO_ECONOMIC]: "Osoba sam sa nižim socio-ekonomskim statusom",
    [SOCIAL_CATEGORY.NONE]: "Ništa od navedenog",
  } satisfies Record<SocialCategory, string>,
  passwordRules: {
    label: "Pravila lozinke",
    met: "ispunjeno",
    notMet: "nije ispunjeno",
  },
  passwordRule: {
    [PASSWORD_RULE.MIN_LENGTH]: "{{passwordMinLength}}+ znakova",
    [PASSWORD_RULE.UPPERCASE]: "veliko slovo",
    [PASSWORD_RULE.LOWERCASE]: "malo slovo",
    [PASSWORD_RULE.DIGIT]: "broj",
    [PASSWORD_RULE.SPECIAL]: "specijalni znak",
  } satisfies Record<PasswordRule, string>,
  register: {
    title: "Registracija",
    credentials: "Podaci za prijavu",
    about: "O tebi",
    terms: "Prihvatam <terms>Uslove korištenja</terms> i <privacy>Politiku privatnosti</privacy>",
    submit: "Registruj se",
    hasAccount: "Već imaš račun?",
    signIn: "Prijavi se",
  },
  completeProfile: {
    title: "Dopuni podatke",
    submit: "Sačuvaj",
  },
  signIn: {
    title: "Prijava",
    submit: "Prijavi se",
    forgot: "Zaboravljena lozinka?",
    noAccount: "Nemaš račun?",
    register: "Registruj se",
    verificationInterrupted: "Prijavi se da nastaviš potvrdu emaila.",
  },
  verify: {
    title: "Potvrdi email",
    sentTo: "Kod je poslan na <email>{{email}}</email>. Važi {{codeTtlMinutes}} minuta.",
    enterLatest:
      "Upiši zadnji kod poslan na <email>{{email}}</email>. Kod važi {{codeTtlMinutes}} minuta od slanja.",
    submit: "Potvrdi",
    notReceived: "Nije stigao kod? Provjeri inbox i spam folder.",
    resend: "Pošalji novi kod",
    resendIn: "Novi kod za {{seconds}} s",
    resent: "Ako račun nije potvrđen, novi kod je poslan.",
    changeEmail: "Pogrešan email? Registruj se ponovo",
  },
  forgot: {
    title: "Zaboravljena lozinka",
    submit: "Pošalji kod",
    back: "Nazad na prijavu",
  },
  reset: {
    title: "Nova lozinka",
    sentTo: "Ako račun postoji, kod je poslan na <email>{{email}}</email>. Važi {{codeTtlMinutes}} minuta.",
    submit: "Sačuvaj lozinku",
    notReceived: "Nije stigao kod?",
    requestNew: "Zatraži novi kod",
    linkExpired: "Link više ne važi?",
    requestCode: "Zatraži kod za novu lozinku",
    doneTitle: "Lozinka je promijenjena",
    doneText: "Sve prijave na tom računu su odjavljene.",
    signIn: "Prijavi se",
  },
  signedIn: {
    signOut: "Odjavi se",
  },
};
