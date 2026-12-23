import { SUPPORT_TICKET_CATEGORY, type SupportTicketCategory } from "@shared/constants/support.const";
import { HELP_ARTICLE, HELP_VIEW, type HelpArticleKey, type HelpArticleText, type HelpView } from "../../../modules/help/help.const";

// Odgovori opisuju ono što aplikacija stvarno radi; nazivi dugmadi su isti kao na ekranima.
export const help = {
  title: "Pomoć",
  views: "Dijelovi pomoći",
  view: {
    [HELP_VIEW.GETTING_STARTED]: "Početak rada",
    [HELP_VIEW.TROUBLESHOOTING]: "Rješavanje problema",
    [HELP_VIEW.CONTACT]: "Kontaktiraj nas",
  } satisfies Record<HelpView, string>,
  article: {
    [HELP_ARTICLE.ACCOUNT_SETUP]: {
      title: "Kako da napravim račun?",
      steps: [
        "Klikni „Registracija“ u gornjem desnom uglu.",
        "Upiši ime, prezime, email i lozinku, pa potvrdi lozinku.",
        "Upiši broj telefona, grad, datum rođenja i spol, i odgovori na pitanje o pripadnosti grupama.",
        "Prihvati Uslove korištenja i Politiku privatnosti i klikni „Registruj se“.",
        "Na tvoj email stiže kod za potvrdu. Upiši ga na stranici koja se otvori poslije registracije.",
      ],
      note: "Bez potvrđenog emaila prijava nije moguća. Ako kod ne stigne, provjeri i neželjenu poštu.",
    },
    [HELP_ARTICLE.LOGIN_ISSUES]: {
      title: "Ne mogu se prijaviti",
      points: [
        { label: "Provjeri email i lozinku:", text: "uvjeri se da su tačni." },
        { label: "Nova lozinka:", text: "na stranici prijave klikni „Zaboravljena lozinka?“." },
        { label: "Očisti cache:", text: "obriši kolačiće i cache browsera." },
        { label: "Drugi browser:", text: "probaj u drugom browseru." },
      ],
      note: "Ako ništa ne pomogne, piši nam kroz „Kontaktiraj nas“. Za to ne moraš imati prijavu.",
    },
  } satisfies Record<HelpArticleKey, HelpArticleText>,
  category: {
    [SUPPORT_TICKET_CATEGORY.GENERAL]: "Općenito",
    [SUPPORT_TICKET_CATEGORY.TECHNICAL]: "Tehnička podrška",
    [SUPPORT_TICKET_CATEGORY.PROFILE]: "Račun i profil",
    [SUPPORT_TICKET_CATEGORY.GRANTS]: "Prijave na grant",
    [SUPPORT_TICKET_CATEGORY.BILLING]: "Plaćanja i finansije",
    [SUPPORT_TICKET_CATEGORY.DONATIONS]: "Donacije i crowdfunding",
  } satisfies Record<SupportTicketCategory, string>,
  contact: {
    email: "Email",
    emailHint: "Odgovor stiže na ovu adresu.",
    emailLocked: "Odgovor stiže na email tvog računa.",
    category: "Kategorija",
    categoryNone: "Bez izbora (Općenito)",
    subject: "Naslov",
    message: "Poruka",
    attachments: "Slike",
    attachmentsHint:
      "Do {{supportAttachmentMaxCount}} slike (JPG, PNG ili WebP), najviše {{supportAttachmentMaxMegabytes}} MB svaka, npr. snimak ekrana s greškom. Video se ne može priložiti: postavi ga npr. na Google Drive ili YouTube i zalijepi link u poruku.",
    addAttachments: "Dodaj slike",
    removeAttachment: "Ukloni sliku {{name}}",
    attachmentsAdded: "Dodano slika: {{count}}.",
    attachmentRemoved: "Slika {{name}} je uklonjena.",
    honeypot: "Ne popunjavaj ovo polje",
    submit: "Pošalji poruku",
    sent: "Poruka je poslana.",
  },
};
