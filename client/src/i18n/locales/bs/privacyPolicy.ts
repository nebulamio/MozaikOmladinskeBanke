import { LEGAL_BLOCK, type LegalDocument } from "../../legalDocument";

// Tekst je prenesen iz stare aplikacije; u dijelu 11 su ispravljeni alati (Google Analytics i Meta piksel). Mijenja ga samo Fondacija Mozaik.
export const privacyPolicy: LegalDocument = {
  title: "Politika privatnosti",
  effectiveDate: "Datum stupanja na snagu: 12. juni 2025.",
  sections: [
    {
      heading: "1. Uvod",
      blocks: [
        { kind: LEGAL_BLOCK.PARAGRAPH, content: { text: "Mozaik Omladinska Banka je posvećena zaštiti vaše privatnosti i ličnih podataka. Ova Politika privatnosti objašnjava kako prikupljamo, koristimo, otkrivamo i štitimo vaše podatke kada koristite našu platformu. Ova politika je u skladu s Općom uredbom o zaštiti podataka (GDPR) Evropske unije i Zakonom o zaštiti ličnih podataka Bosne i Hercegovine." } },
        { kind: LEGAL_BLOCK.PARAGRAPH, content: { text: "Korištenjem platforme Mozaik Omladinska Banka, saglasni ste s praksama obrade podataka opisanim u ovoj politici." } },
      ],
    },
    {
      heading: "2. Podaci koje prikupljamo",
      blocks: [
        { kind: LEGAL_BLOCK.SUBHEADING, text: "2.1 Lični podaci" },
        { kind: LEGAL_BLOCK.PARAGRAPH, content: { text: "Prikupljamo sljedeće vrste ličnih podataka:" } },
        {
          kind: LEGAL_BLOCK.LIST,
          items: [
            { label: "Podaci o računu:", text: "Ime, email adresa, lozinka, broj telefona" },
            { label: "Profilni podaci:", text: "Profesionalno iskustvo, obrazovanje, vještine, certifikati" },
            { label: "Demografski podaci:", text: "Spol, godina rođenja, lokacija (grad/država)" },
            { label: "Podaci komunikacije:", text: "Poruke, objave, komentari i drugi sadržaji koje kreirate" },
            { label: "Podaci za grant aplikacije:", text: "Informacije dostavljene za aplikacije i mogućnosti finansiranja" },
          ],
        },
        { kind: LEGAL_BLOCK.SUBHEADING, text: "2.2 Automatski prikupljeni podaci" },
        {
          kind: LEGAL_BLOCK.LIST,
          items: [
            { label: "Podaci o korištenju:", text: "Posjećene stranice, korištene funkcije, vrijeme provedeno na platformi" },
            { label: "Podaci o uređaju:", text: "IP adresa, tip preglednika, tip uređaja, operativni sistem" },
            { label: "Podaci o lokaciji:", text: "Približna lokacija na osnovu IP adrese" },
            { label: "Kolačići i slične tehnologije:", text: "Za autentifikaciju i korisničke postavke" },
          ],
        },
      ],
    },
    {
      heading: "3. Kako koristimo vaše podatke",
      blocks: [
        { kind: LEGAL_BLOCK.PARAGRAPH, content: { text: "Vaše lične podatke koristimo u sljedeće svrhe:" } },
        {
          kind: LEGAL_BLOCK.LIST,
          items: [
            { label: "Pružanje usluge:", text: "Održavanje i rad naše mrežne platforme" },
            { label: "Upravljanje računom:", text: "Kreiranje i upravljanje vašim korisničkim računom" },
            { label: "Komunikacija:", text: "Omogućavanje razmjene poruka i umrežavanja među korisnicima" },
            { label: "Obrada grantova:", text: "Procesuiranje aplikacija i finansijskih mogućnosti" },
            { label: "Uparivanje vještina:", text: "Preporuke kontakata i prilika na osnovu vaših vještina" },
            { label: "Poboljšanje platforme:", text: "Analiza načina korištenja i unapređenje naših usluga" },
            { label: "Sigurnost:", text: "Detekcija i prevencija prevara, zloupotreba i sigurnosnih prijetnji" },
            { label: "Pravna usklađenost:", text: "Ispunjavanje zakonskih obaveza i zaštita naših prava" },
          ],
        },
      ],
    },
    {
      heading: "4. Pravna osnova za obradu (GDPR)",
      blocks: [
        { kind: LEGAL_BLOCK.PARAGRAPH, content: { text: "Prema GDPR-u, obrađujemo vaše lične podatke na osnovu:" } },
        {
          kind: LEGAL_BLOCK.LIST,
          items: [
            { label: "Saglasnosti:", text: "Kada se izričito složite s obradom podataka" },
            { label: "Izvršenja ugovora:", text: "Radi ispunjenja ugovora o korištenju usluga" },
            { label: "Legitimnog interesa:", text: "Za sigurnost platforme, prevenciju prevara i poboljšanje usluga" },
            { label: "Pravne obaveze:", text: "Usklađivanje sa zakonima i propisima" },
          ],
        },
      ],
    },
    {
      heading: "5. Dijeljenje i otkrivanje podataka",
      blocks: [
        { kind: LEGAL_BLOCK.PARAGRAPH, content: { text: "Vaše podatke možemo dijeliti u sljedećim slučajevima:" } },
        {
          kind: LEGAL_BLOCK.LIST,
          items: [
            { label: "S drugim korisnicima:", text: "Informacije iz profila koje odlučite učiniti javnim" },
            { label: "Pružateljima usluga:", text: "Vanjski partneri koji pomažu u radu platforme" },
            { label: "Partnerima za grantove:", text: "Organizacije koje nude finansijske prilike (uz vašu saglasnost)" },
            { label: "Pravne obaveze:", text: "Kada to zahtijeva zakon ili radi zaštite naših prava" },
            { label: "Poslovni transferi:", text: "U slučaju spajanja, akvizicije ili prodaje imovine" },
          ],
        },
        { kind: LEGAL_BLOCK.PARAGRAPH, content: { text: "Ne prodajemo vaše lične podatke trećim stranama u marketinške svrhe." } },
      ],
    },
    {
      heading: "6. Sigurnost podataka",
      blocks: [
        { kind: LEGAL_BLOCK.PARAGRAPH, content: { text: "Primjenjujemo odgovarajuće tehničke i organizacione mjere za zaštitu vaših podataka:" } },
        {
          kind: LEGAL_BLOCK.LIST,
          items: [
            { text: "Enkripcija podataka tokom prenosa i skladištenja" },
            { text: "Kontrole pristupa i sistemi autentifikacije" },
            { text: "Redovni sigurnosni auditi i monitoring" },
            { text: "Obuka zaposlenih o zaštiti podataka" },
            { text: "Protokoli za odgovor na incidente" },
          ],
        },
      ],
    },
    {
      heading: "7. Vaša prava prema GDPR-u",
      blocks: [
        { kind: LEGAL_BLOCK.PARAGRAPH, content: { text: "Imate sljedeća prava u vezi sa svojim ličnim podacima:" } },
        {
          kind: LEGAL_BLOCK.LIST,
          items: [
            { label: "Pravo na pristup:", text: "Traženje informacija o podacima koje obrađujemo" },
            { label: "Pravo na ispravku:", text: "Ispravljanje netačnih ili nepotpunih podataka" },
            { label: "Pravo na brisanje:", text: "Zahtjev za brisanje vaših podataka" },
            { label: "Pravo na ograničenje:", text: "Ograničavanje načina na koji koristimo vaše podatke" },
            { label: "Pravo na prenosivost:", text: "Dobijanje podataka u strukturiranom formatu" },
            { label: "Pravo na prigovor:", text: "Prigovor na određene vrste obrade podataka" },
            { label: "Pravo na povlačenje saglasnosti:", text: "Povlačenje saglasnosti za obradu podataka" },
          ],
        },
        { kind: LEGAL_BLOCK.PARAGRAPH, content: { text: "Da biste ostvarili ova prava, kontaktirajte nas na", link: { text: "privacy@OB.mozaik.ba", href: "mailto:privacy@OB.mozaik.ba" } } },
      ],
    },
    {
      heading: "8. Zadržavanje podataka",
      blocks: [
        { kind: LEGAL_BLOCK.PARAGRAPH, content: { text: "Vaše podatke čuvamo samo onoliko dugo koliko je potrebno za svrhe navedene u ovoj politici:" } },
        {
          kind: LEGAL_BLOCK.LIST,
          items: [
            { label: "Podaci o računu:", text: "Do brisanja računa ili 3 godine neaktivnosti" },
            { label: "Podaci komunikacije:", text: "7 godina zbog zakonskih obaveza" },
            { label: "Podaci o grantovima:", text: "10 godina zbog revizije i izvještavanja" },
            { label: "Analitika korištenja:", text: "Anonimizacija nakon 2 godine" },
          ],
        },
      ],
    },
    {
      heading: "9. Međunarodni transferi podataka",
      blocks: [
        { kind: LEGAL_BLOCK.PARAGRAPH, content: { text: "Vaši podaci se uglavnom pohranjuju i obrađuju unutar Evropskog ekonomskog prostora (EEA). Svaki prijenos u treće zemlje bit će zaštićen odgovarajućim sigurnosnim mjerama u skladu s GDPR-om." } },
      ],
    },
    {
      heading: "10. Privatnost djece",
      blocks: [
        { kind: LEGAL_BLOCK.PARAGRAPH, content: { text: "Naša platforma nije namijenjena korisnicima mlađim od 16 godina. Ne prikupljamo svjesno podatke od djece mlađe od 16 godina. Ako saznate da nam je dijete dostavilo podatke, molimo da nas odmah kontaktirate." } },
      ],
    },
    {
      heading: "11. Kolačići i praćenje",
      blocks: [
        { kind: LEGAL_BLOCK.PARAGRAPH, content: { text: "Koristimo kolačiće i slične tehnologije podijeljene u sljedeće kategorije:" } },
        {
          kind: LEGAL_BLOCK.LIST,
          items: [
            { label: "Nužni", text: "– održavanje prijave (sesija), sigurnost i jezik. Uvijek su aktivni jer bez njih platforma ne može raditi." },
            { label: "Analitički", text: "– analiza korištenja platforme putem Google Analytics (preko Google Tag Managera)." },
            { label: "Marketinški", text: "– mjerenje kampanja i prikazivanje relevantnih oglasa putem Meta (Facebook) piksela." },
            { label: "Funkcionalni", text: "– pamćenje dodatnih postavki i personalizovan sadržaj." },
          ],
        },
        { kind: LEGAL_BLOCK.PARAGRAPH, content: { text: "Analitički, marketinški i funkcionalni kolačići koriste se samo uz vašu saglasnost. Vaš izbor čuvamo u kolačiću mozaik_consent 180 dana, a možete ga promijeniti bilo kada." } },
      ],
    },
    {
      heading: "12. Promjene ove politike",
      blocks: [
        { kind: LEGAL_BLOCK.PARAGRAPH, content: { text: "Povremeno možemo ažurirati ovu Politiku privatnosti. Obavijestit ćemo vas o svim značajnim promjenama objavljivanjem nove verzije na ovoj stranici i ažuriranjem datuma stupanja na snagu. Nastavkom korištenja platforme prihvatate ažuriranu politiku." } },
      ],
    },
    {
      heading: "13. Kontakt informacije",
      blocks: [
        { kind: LEGAL_BLOCK.SUBHEADING, text: "Kontrolor podataka:" },
        { kind: LEGAL_BLOCK.PARAGRAPH, content: { text: "Fondacija Mozaik" } },
        { kind: LEGAL_BLOCK.PARAGRAPH, content: { text: "Adresa: Splitska 14, 71000 Sarajevo, Bosna i Hercegovina" } },
        { kind: LEGAL_BLOCK.PARAGRAPH, content: { text: "Email:", link: { text: "info@mozaik.ba", href: "mailto:info@mozaik.ba" } } },
        { kind: LEGAL_BLOCK.PARAGRAPH, content: { text: "Telefon:", link: { text: "033 266-480", href: "tel:+38733266480" } } },
        { kind: LEGAL_BLOCK.PARAGRAPH, content: { text: "ID broj: 4200262940008" } },
        { kind: LEGAL_BLOCK.SUBHEADING, text: "Službenik za zaštitu ličnih podataka:" },
        { kind: LEGAL_BLOCK.PARAGRAPH, content: { label: "Ime i prezime:", text: "Aldin Aličić" } },
        { kind: LEGAL_BLOCK.PARAGRAPH, content: { label: "Pozicija:", text: "Menadžer finansija i računovodstva" } },
        { kind: LEGAL_BLOCK.PARAGRAPH, content: { label: "Email:", link: { text: "aldin@mozaik.ba", href: "mailto:aldin@mozaik.ba" } } },
        { kind: LEGAL_BLOCK.PARAGRAPH, content: { label: "Telefon:", link: { text: "+387 62 799 518", href: "tel:+38762799518" } } },
      ],
    },
    {
      heading: "14. Nadležni organ",
      blocks: [
        { kind: LEGAL_BLOCK.PARAGRAPH, content: { text: "Ako imate pritužbe na način na koji obrađujemo vaše lične podatke, možete podnijeti žalbu Agenciji za zaštitu ličnih podataka Bosne i Hercegovine ili lokalnom organu za zaštitu podataka ako se nalazite u EU." } },
      ],
    },
  ],
};
