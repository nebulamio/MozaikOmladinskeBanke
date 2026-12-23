import { LEGAL_BLOCK, type LegalDocument } from "../../legalDocument";

// Tekst je prenesen iz stare aplikacije bez izmjena; mijenja ga samo Fondacija Mozaik.
export const termsOfUse: LegalDocument = {
  title: "Uslovi korištenja",
  effectiveDate: "Datum stupanja na snagu: 12. juni 2025.",
  sections: [
    {
      heading: "1. Prihvatanje uslova",
      blocks: [
        { kind: LEGAL_BLOCK.PARAGRAPH, content: { text: "Dobrodošli na platformu Mozaik Omladinska Banka, kojom upravlja Fondacija Mozaik (\"Fondacija\", \"mi\", \"naš\" ili \"nas\"). Ovi Uslovi korištenja (\"Uslovi\") regulišu vaš pristup i korištenje naše web stranice, mobilne aplikacije i povezanih usluga (zajednički: \"Usluga\")." } },
        { kind: LEGAL_BLOCK.PARAGRAPH, content: { text: "Korištenjem naše Usluge slažete se da ćete poštovati ove Uslove. Ako se ne slažete s bilo kojim dijelom ovih Uslova, ne smijete pristupiti Usluzi." } },
      ],
    },
    {
      heading: "2. Korisnički računi i podobnost",
      blocks: [
        { kind: LEGAL_BLOCK.SUBHEADING, text: "2.1 Kreiranje računa" },
        { kind: LEGAL_BLOCK.PARAGRAPH, content: { text: "Za korištenje određenih funkcija naše Usluge, morate kreirati račun. Slažete se da ćete:" } },
        {
          kind: LEGAL_BLOCK.LIST,
          items: [
            { text: "Pružiti tačne, aktuelne i potpune informacije" },
            { text: "Održavati i ažurirati podatke svog računa" },
            { text: "Čuvati lozinku sigurnom i povjerljivom" },
            { text: "Preuzeti odgovornost za sve aktivnosti na svom računu" },
            { text: "Odmah nas obavijestiti o neovlaštenom pristupu" },
          ],
        },
        { kind: LEGAL_BLOCK.SUBHEADING, text: "2.2 Podobnost" },
        { kind: LEGAL_BLOCK.PARAGRAPH, content: { text: "Morate imati najmanje 16 godina da biste koristili našu Uslugu. Korištenjem Usluge potvrđujete i garantujete da ispunjavate ovaj starosni zahtjev i da imate pravnu sposobnost da prihvatite ove Uslove." } },
      ],
    },
    {
      heading: "3. Svrha i korištenje platforme",
      blocks: [
        { kind: LEGAL_BLOCK.SUBHEADING, text: "3.1 Svrha platforme" },
        { kind: LEGAL_BLOCK.PARAGRAPH, content: { text: "Mozaik Omladinska Banka je osmišljena da olakša profesionalno umrežavanje, razvoj vještina i pristup finansijskim prilikama. Naša platforma omogućava korisnicima da:" } },
        {
          kind: LEGAL_BLOCK.LIST,
          items: [
            { text: "Kreiraju profesionalne profile i predstave vještine" },
            { text: "Povezuju se s drugim profesionalcima i organizacijama" },
            { text: "Aplikuju za grantove i finansijske prilike" },
            { text: "Dijele znanje i učestvuju u profesionalnim diskusijama" },
            { text: "Pristupe resursima za obuku i razvoj" },
          ],
        },
        { kind: LEGAL_BLOCK.SUBHEADING, text: "3.2 Prihvatljivo korištenje" },
        { kind: LEGAL_BLOCK.PARAGRAPH, content: { text: "Slažete se da ćete Uslugu koristiti samo u zakonite svrhe i u skladu s ovim Uslovima. Slažete se da NEĆETE:" } },
        {
          kind: LEGAL_BLOCK.LIST,
          items: [
            { text: "Kršiti važeće zakone ili propise" },
            { text: "Povrijediti prava intelektualne svojine" },
            { text: "Objavljivati lažne, obmanjujuće ili prevarantske informacije" },
            { text: "Uznemiravati, zlostavljati ili povrijediti druge korisnike" },
            { text: "Slati spam ili neželjene poruke" },
            { text: "Uploadovati zlonamjerni kod ili viruse" },
            { text: "Pokušavati neovlašten pristup našim sistemima" },
            { text: "Korištiti automatizirane alate bez dozvole" },
          ],
        },
      ],
    },
    {
      heading: "4. Sadržaj i intelektualna svojina",
      blocks: [
        { kind: LEGAL_BLOCK.PARAGRAPH, content: { text: "Sadržaj koji objavite ostaje vaše vlasništvo, ali nam dajete globalnu, neekskluzivnu, besplatnu licencu za korištenje, prikazivanje i distribuciju tog sadržaja unutar Usluge. Slažete se da ste odgovorni za sav sadržaj koji objavite." } },
      ],
    },
    {
      heading: "5. Aplikacije za grantove i finansiranje",
      blocks: [
        { kind: LEGAL_BLOCK.PARAGRAPH, content: { text: "Ako aplicirate za grantove putem naše platforme, prihvatate da će podaci koje pružite biti dijeljeni s partnerima i organizacijama koje nude finansiranje. Nismo odgovorni za ishod aplikacija." } },
      ],
    },
    {
      heading: "6. Privatnost i zaštita podataka",
      blocks: [
        { kind: LEGAL_BLOCK.PARAGRAPH, content: { text: "Vaša privatnost nam je važna. Naše prikupljanje i korištenje podataka uređeno je našom Politikom privatnosti. Korištenjem Usluge potvrđujete da ste pročitali i razumjeli tu politiku." } },
      ],
    },
    {
      heading: "7. Plaćanje i pretplate",
      blocks: [
        { kind: LEGAL_BLOCK.PARAGRAPH, content: { text: "Određene funkcije Usluge mogu zahtijevati plaćanje ili pretplatu. Prihvatate da ćete platiti sve naknade povezane s vašim računom i da su one nepovratne, osim ako nije drugačije navedeno." } },
      ],
    },
    {
      heading: "8. Odricanje od odgovornosti i ograničenje odgovornosti",
      blocks: [
        { kind: LEGAL_BLOCK.PARAGRAPH, content: { text: "Usluga se pruža \"takva kakva jeste\" i \"kako je dostupna\". Ne garantujemo da će Usluga uvijek biti dostupna ili bez grešaka. U najvećoj mjeri dopuštenoj zakonom, odričemo se svih garancija." } },
      ],
    },
    {
      heading: "9. Suspenzija i prekid računa",
      blocks: [
        { kind: LEGAL_BLOCK.PARAGRAPH, content: { text: "Možemo suspendovati ili zatvoriti vaš račun ako prekršite ove Uslove ili ako je to potrebno radi zaštite platforme ili drugih korisnika." } },
      ],
    },
    {
      heading: "10. Mjerodavno pravo i rješavanje sporova",
      blocks: [
        { kind: LEGAL_BLOCK.PARAGRAPH, content: { text: "Ovi Uslovi regulisani su zakonima Bosne i Hercegovine. Svi sporovi biće riješeni pred nadležnim sudovima u Sarajevu." } },
      ],
    },
    {
      heading: "11. Promjene uslova",
      blocks: [
        { kind: LEGAL_BLOCK.PARAGRAPH, content: { text: "Možemo povremeno ažurirati ove Uslove. Ako napravimo značajne promjene, obavijestićemo vas putem platforme ili e-maila. Nastavak korištenja nakon promjena znači da prihvatate nove Uslove." } },
      ],
    },
    {
      heading: "12. Ostale odredbe",
      blocks: [
        { kind: LEGAL_BLOCK.PARAGRAPH, content: { text: "Ako se neka odredba ovih Uslova pokaže nevažećom, preostale odredbe ostaju na snazi. Naš propust da ostvarimo neko pravo ne znači odricanje od tog prava u budućnosti." } },
      ],
    },
    {
      heading: "13. Kontakt informacije",
      blocks: [
        { kind: LEGAL_BLOCK.PARAGRAPH, content: { text: "Ako imate pitanja o ovim Uslovima, možete nas kontaktirati na:" } },
        { kind: LEGAL_BLOCK.PARAGRAPH, content: { label: "Email:", text: "info@OB.mozaik.ba" } },
        { kind: LEGAL_BLOCK.PARAGRAPH, content: { label: "Adresa:", text: "Splitska 14, 71000 Sarajevo, Bosna i Hercegovina" } },
      ],
    },
  ],
  closing: "Korištenjem platforme Mozaik Omladinska Banka potvrđujete da ste pročitali, razumjeli i da prihvatate da ćete se pridržavati ovih Uslova korištenja.",
};
