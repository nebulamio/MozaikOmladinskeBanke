# Faza 2: obavijesti (notifikacijski centar)

23.12.2026. Podjela na 2a i 2b je potvrđena 23.12.2026. **Dio 2a je u kodu** (commiti `7e73d7a`, `2e6b87d`, `cb75ccd`); dio 2b nije počeo. Kako 2a radi piše u `docs/tehnicka-dokumentacija.md`. Tvrdnje o starom sistemu su iz `origin/development` na `5c416e3e0`; putanje su relativne na stari repo.

## 1. Šta radi stari centar

| Dio | Kako radi | Gdje |
|---|---|---|
| Događaj | upisuje se u istoj transakciji kao poslovna izmjena, obrađuje se poslije nje i svake minute | `server/notifications/center/index.ts` |
| Šabloni | tekst emaila i zvona po akciji, primaocima i statusu; u izradi, aktivan, arhiviran | `server/services/notificationTemplates.service.ts` |
| Primaoci | autor, tim, korisnik, donator… i stare uloge i permisije po banci i godini | `server/notifications/center/recipients.ts` |
| Red za email | ponovni pokušaji poslije 1, 5, 30 i 120 minuta; kodovi se nikad ne ponavljaju | `server/notifications/center/emailQueue.ts` |
| Zvono | in-app obavijesti, WebSocket, stranica „Obavještenja“; nepročitane se skrivaju poslije 60 dana | `server/services/notification-v2.service.ts` |
| Dnevnik slanja | svaki događaj i email, s ponovnim slanjem neuspjelih; čuva se 6 mjeseci; kodovi su maskirani | `server/services/notificationLog.service.ts` |
| Izgled emaila | boje, tekst dugmeta i tri podnožja | `shared/constants/notification-center/emailSettings.const.ts` |
| Analitika | brojke i blokirane adrese iz Breva | `server/services/notificationAnalytics.service.ts` |
| Podsjetnici o realizaciji | jutarnji posao za projekte u realizaciji | `server/services/realizationReminders.service.ts` |

Akcija ima 48: 38 može ići i u zvono, 10 samo na email.

## 1a. Odluke 23.12.2026: tekst i akcije

1. **Tekst emaila dolazi iz šablona u centru, ne iz koda.** Početni tekst je u kodu (`server/notifications/templates/`), a start servera upisuje šablon koji nedostaje; izmjenu početnog teksta prenosi `db:migrate`.
2. **Tekst se prenosi tačno kako piše u starom šablonu**: naslov, tijelo s HTML-om, tekst zvona, naziv šablona. Ništa se ne skraćuje, ne prepravlja i ne prebacuje s „vi“ na „ti“. Izuzetak su samo mjesta gdje stari tekst u novom sistemu nije tačan ili nije siguran (tabela ispod). Mijenja ga poslije samo osoba s pravom, u editoru.
3. **Izvor teksta su trenutni šabloni iz stare baze** (`notification_templates`, aktivni), jer ih je admin mogao mijenjati poslije seeda. Izvoz ide SQL upitom, kao kod banaka. Seed (`scripts/seed-notification-templates.ts`: 71 šablon za 38 akcija) služi samo za poređenje i dok izvoza nema.
4. **Ko dodaje ekran ili akciju u katalog prava, u istom koraku dodaje i akcije tog modula u centar** (kontrolna lista u dijelu 7). Modul nije završen dok njegove obavijesti ne rade.

Da tekst može ostati isti, isto ostaje i ono na šta se oslanja:
- ključevi akcija i varijable (`{{recipientName}}`, `{{verificationCode}}`…) iz `shared/constants/notification-center/actions.const.ts`;
- HTML koji editor dozvoljava: oznake `p, br, div, span, strong, b, em, i, u, s, strike, a, ul, ol, li, font` i atributi `href, target, rel, style, color, size, align` (`server/services/notificationTemplates.service.ts:37-38`);
- okvir emaila (zaglavlje, dugme, tri podnožja) s početnim vrijednostima iz `emailSettings.const.ts`; ime pošiljaoca dolazi iz `APP_SENDER_NAME`, kao u starom.

**Odstupanja od starog teksta (odluka 23.12.2026).** Stari tekst se mijenja samo tamo gdje u novom sistemu više nije tačan ili nije siguran; sve ostalo ostaje znak po znak, pa i obraćanje s „vi“ i izgled. Svako odstupanje se upisuje ovdje, a tekst se dalje mijenja u centru.

| Šablon | Staro | Početni tekst u novom | Zašto |
|---|---|---|---|
| Potvrda emaila | „Zdravo {{recipientName}}!“ | „Zdravo!“ | ime se ne piše dok email nije potvrđen (`02-korak-2-racun.md`, dio 6): ko registruje tuđu adresu, kroz ime bi poslao svoju poruku |
| Potvrda emaila | „Nakon verifikacije email adrese, vodit ćemo vas kroz kratki onboarding proces da personalizujemo vaše iskustvo.“ | rečenica se izostavlja | onboarding je dio registracije; poslije potvrde osoba je odmah prijavljena |
| Kod za novu lozinku | „3. Unesite ovaj 6-cifren kod“ | „3. Unesite ovaj 8-cifren kod“ | kod za novu lozinku ima 8 cifara |
| Kod za novu lozinku | „2. Kliknite "Zaboravio sam lozinku"“ | „2. Kliknite "Zaboravljena lozinka?"“ | tako se link zove na ekranu prijave |
| Kod za novu lozinku | „Zdravo {{recipientName}},“ | isto; za račun s nepotvrđenim emailom ime je prazno, pa piše „Zdravo,“ | isti razlog kao u prvom redu |
| Reset lozinke od admina | „Kliknite na dugme ispod da kreirate novu lozinku“ i dugme s linkom | „Kopirajte i zalijepite sljedeći link u vaš browser da kreirate novu lozinku:“ i link kao tekst | link nosi token, a šablon ga ne smije staviti u `href` ni u naslov (u dnevniku slanja je maskiran); okvir emaila zato nema dugme s tokenom |
| Reset lozinke od admina | „Pozdrav {{recipientName}},“ | isto; za račun s nepotvrđenim emailom ime je prazno | isti razlog kao u prvom redu |

Naslovi („Potvrdite vašu email adresu - …“, „Kod za resetovanje lozinke - …“), rok od 15 minuta, potpis i boje ostaju kao u starom. Isto pravilo važi za šablone ostalih modula: odstupa se samo kad stari tekst opisuje nešto čega u novom nema, i to se upisuje u ovu tabelu.

## 2. Šta novi sistem danas stvarno šalje

Tri emaila: kod za potvrdu računa, kod za novu lozinku i link za novu lozinku koji šalje system admin (ekran Korisnici). Svi:
- idu odmah, bez reda i ponavljanja;
- šalju se s tekstom iz šablona u bazi, a svaki se upisuje u dnevnik;
- imaju samo jednog primaoca, osobu na koju se odnosi;
- nemaju zvono ni u starom sistemu.

Bosanski tekst je prepisan iz starog sistema, uz odstupanja iz dijela 1a. Ako slanje ne uspije, razlog piše u dnevniku slanja.

Zato red za slanje, zvono, postavke obavijesti i primaoci po akcijama danas ne bi imali nijednog korisnika. Ne bismo ih mogli ni provjeriti na stvarnom slučaju.

## 3. Faza 2 u dva dijela

| Dio | Kada | Šta ulazi |
|---|---|---|
| **2a** | odmah poslije faze 1 | Šabloni s tekstom iz starog sistema (dva emaila o računu), okvir emaila s početnim izgledom, Dnevnik slanja |
| **2b** | s prvim modulom koji šalje obavijest o radu u aplikaciji | događaji u transakciji, red s ponavljanjem, primaoci po akcijama, zvono i stranica Obavijesti, postavke osobe, novi šabloni i statusi, Izgled emaila |
| **Uz svoj modul** | kasnije | podsjetnici o realizaciji uz grantove; ostale akcije svaka uz svoj modul |
| **Prije puštanja u rad** | uz Brevo listu | Analitika, jer traži pravi Brevo nalog |

Ništa iz starog centra se ne gubi, samo svaki dio dolazi kad ga nešto koristi. Ovo zamjenjuje dogovor od 22.12. („prenosi se u komplet“).

## 4. Dio 2a

### Tabele

| Tabela | Kolone | Pravila |
|---|---|---|
| `notification_templates` | `id`, `action`, audit kolone | jedan šablon po akciji; `action` iz konstante (CHECK) |
| `notification_template_texts` | `template_id`, `locale`, `subject`, `body_html`, `version`, audit kolone | jedan red po šablonu i jeziku; u bazi je samo `bs`, a `en` je u kodu; `version` sprečava prepisivanje tuđe izmjene |
| `notification_emails` | `id`, `action`, `template_id`, `user_id`, `email`, `subject`, `body_html`, `status`, `last_error`, `provider_message_id`, `sent_at`, `created_at` | dnevnik: jedan red po emailu; kod je uvijek maskiran; `status`: šalje se, poslano, neuspjelo |

- U 2b `notification_templates` dobija naziv, primaoce i status, a `notification_emails` vezu na događaj i pokušaje slanja. Postojeći redovi ostaju.
- Dnevnik se briše poslije 6 mjeseci, u postojećem satnom poslu za čišćenje.
- Kad dođe brisanje osobe, njeni emailovi u dnevniku se anonimiziraju zajedno s njenim podacima.

### Kako radi slanje

1. `notify(akcija, podaci)` ostaje jedini ulaz; pozivi u modulu za račun se ne mijenjaju.
2. Server učita šablon, upiše red u dnevnik s maskiranim kodom i pošalje pravi email.
3. Ishod (poslano ili greška) upisuje se u isti red. Red koji ostane „šalje se“ poslije pada servera prelazi u „neuspjelo“.

**Email o računu mora uvijek otići.** U starom sistemu registracija prestane slati kod ako za akciju nema aktivnog šablona; server to samo upiše kao upozorenje. U novom je početni tekst (prepisan iz starog šablona, dio 1a) u kodu kao rezerva, a start servera dopunjava šablon koji nedostaje, kao što već radi s katalogom akcija. Šablon za račun se može mijenjati, ali ne i ugasiti.

### Ekrani

| Ekran | Adresa | Akcije u katalogu |
|---|---|---|
| Šabloni obavijesti | `/sabloni-obavijesti` | `sabloni-obavijesti.pregled`, `sabloni-obavijesti.uredi` |
| Dnevnik slanja | `/dnevnik-slanja` | `dnevnik-slanja.pregled` |

- Dva su ekrana umjesto jednog s tabovima, jer dnevnik sadrži email adrese.
- **Odluka vlasnice 23.12.2026:** ovo su obični ekrani, modul „Notifikacijski centar“. System admin ih može dodijeliti bilo kojoj osobi, a sam ih nema.
- „Pošalji ponovo“ dolazi u 2b. Kod se ne može ponoviti, jer je u bazi samo maskiran.

**Šabloni:** lista s pretragom, uređivanje naslova i teksta, pregled emaila s primjerom, „Vrati početni tekst“.
- Podaci koje upisuje sistem (ime, kod, rok) su zaključana polja u tekstu, kao u novom ekranu finansija u starom sistemu. Tako se ne može napraviti polomljena varijabla.
- Kod je obavezan: šablon bez njega se ne može sačuvati.
- Uređuje se bosanski tekst. Stari sistem nema engleske šablone; engleski ostaje iz koda dok ne dođe prebacivanje jezika.
- Server čisti HTML istim spiskom oznaka i atributa kao stari (dio 1a), da stari tekst prođe neizmijenjen.
- „Vrati početni tekst“ vraća tekst prenesen iz starog sistema.
- Ako je neko drugi u međuvremenu sačuvao isti šablon, izmjena se ne prepisuje, nego se prikaže poruka (409).

**Dnevnik:** lista s filterima akcija, ishod i datum od–do, pretraga po emailu i imenu, pregled poslanog emaila s maskiranim kodom i greška slanja.

### Koraci

Koraci 0–4 su urađeni (23.12.2026).

**Rezultat koraka 0** (izvoz iz stare baze 23.12.2026, upit `server/import/notifications/export.sql`):
- U bazi je 95 šablona za 40 akcija, svi aktivni. Seed ima 71 šablon.
- **Račun:** naslov i tijelo oba šablona se od početnog teksta u kodu razlikuju samo u odstupanjima iz dijela 1a. Boje zaglavlja i podnožje za račun su isti kao u bazi.
- Od 70 šablona koji postoje i u seedu i u bazi, 65 je potpuno isto. U 4 (zahtjev i ugovor „odbijen“, plavi i narandžasti) je u tekstu zvona drugačiji redoslijed rečenica, a u „Crowdfunding – refund izvršen – donator“ nedostaje tačka na kraju rečenice. Pri uvozu važi tekst iz baze.
- Samo u bazi je 25 šablona: 20 za finansije i 5 za podršku.
- Samo u seedu je „Novi komentar na prijavu – Plavi grant“ (`blue_comment`), pa za tu akciju u bazi nema šablona.
- Svi šabloni koriste samo HTML oznake dozvoljene u dijelu 1a.

| # | Šta | Gotovo kad |
|---|---|---|
| 0 | izvoz šablona i izgleda emaila iz stare baze (SQL upit, fajl izvan projekta); poređenje sa seedom | zna se koji se šabloni razlikuju od seeda; za račun postoji tačan tekst |
| 1 | konstante (akcije, varijable), šema, migracija; početni tekst dva šablona prepisan iz starog, znak po znak, uz odstupanja iz dijela 1a; okvir emaila | server na praznoj bazi sam upiše oba šablona; skripta potvrdi da se naslov i tijelo od starih razlikuju samo u zapisanim odstupanjima |
| 2 | slanje iz baze i upis u dnevnik | registracija šalje email sa starim tekstom i okvirom, a u dnevniku nema koda |
| 3 | API i ekran Šabloni obavijesti | izmijenjen tekst vidi se u sljedećem emailu |
| 4 | API i ekran Dnevnik slanja | neuspjelo slanje vidi se s razlogom |
| 5 | recenzenti, Fable provjera, tehnička dokumentacija | nema otvorenih nalaza |

Koraci 3 i 4 mogu ići paralelno, dva agenta u odvojenim kopijama. Koraci 1 i 2 idu prvi, jer ih oba koriste.

## 5. Dio 2b: odluke koje već važe

- Primaoci su osobe koje imaju akciju na banci za tu godinu, ne uloge. Zato 2b traži modul Banke (`bank_team` i `user_banks`, kroz zajednički helper) ako obavijest ide timu ili odboru banke.
- Uz to ostaju primaoci iz samog događaja: autor, tim, pozvana osoba, donator.
- Događaj se upisuje u istoj transakciji kao izmjena, pa obavijest ne može otići za nešto što nije sačuvano.
- Ključevi akcija ostaju isti kao u starom centru, da šabloni mogu doći s uvozom. Pri uvozu se prevode samo primaoci, jer su to stare uloge; tekst i HTML ostaju isti, jer novi sistem dozvoljava iste oznake i atribute kao stari (dio 1a).
- Zvono koristi kolačić sesije pri spajanju (`02-korak-2-racun.md`, dio 2). Isti kanal može javiti i promjenu prava, što je tamo otvoreno pitanje.
- Uređivanje tekstova za finansije (grana `feature/finance-notifications`) u novom ne treba poseban ekran, ali traži pravo ograničeno na određene akcije. To se rješava kad dođu Finansije.

## 6. Koraci dijela 2b

Počinje s prvim modulom koji šalje obavijest o radu u aplikaciji. Redoslijed:

| # | Šta | Gotovo kad |
|---|---|---|
| 1 | Šablon dobija naziv, primaoce, statuse okidače, link i stanje (u izradi, aktivan, arhiviran); više šablona po akciji | dva šablona iste akcije s različitim statusom šalju različit tekst |
| 2 | Događaj u istoj transakciji kao izmjena; obrada poslije nje i svake minute | poništena izmjena ne šalje ništa; pad servera ne gubi događaj |
| 3 | Red za email s ponovnim pokušajima (1, 5, 30 i 120 min); „Pošalji ponovo“ u dnevniku | neuspjelo slanje se samo ponovi; kod se nikad ne ponavlja |
| 4 | Primaoci: iz događaja (autor, tim, pozvana osoba, donator) i osobe s akcijom na banci i godini | obavijest dobije samo osoba koja ima akciju na toj banci |
| 5 | Zvono, stranica Obavijesti, WebSocket | nova obavijest stigne bez osvježavanja; pročitano se pamti |
| 6 | Postavke obavijesti osobe: prekidači i kolone postoje od 25.12.2026 (`07-profil-postavke.md`), ostaje da ih slanje poštuje | isključena vrsta ne stiže; emailovi o računu se ne mogu isključiti |
| 7 | Ekran Izgled emaila (boje, tekst dugmeta, tri podnožja) | izmjena se vidi u sljedećem emailu |
| 8 | Uvoz svih starih šablona (tekst neizmijenjen; primaoci se prevode iz uloga u akcije) | broj i tekst šablona jednaki izvozu; razlike u izvještaju |
| 9 | Recenzenti, 390 px, tehnička dokumentacija, mapa prenosa | nema otvorenih nalaza |

Analitika (Brevo) ostaje za pred puštanje u rad.

## 7. Akcije centra po modulima

Uz modul dolaze njegove akcije. Kontrolna lista za svaki modul koji dodaje ekran ili akciju u katalog prava:

1. Pronaći u starom `events.ts` sve obavijesti koje taj dio šalje.
2. Dodati ključ akcije (isti kao stari), njene varijable, linkove i dozvoljene primaoce u konstante centra.
3. Prenijeti šablone te akcije iz izvoza, tekst neizmijenjen; skripta poredi sa starim.
4. Primaoce po staroj ulozi zamijeniti akcijom iz kataloga prava (npr. „osobe s akcijom X na banci“).
5. Pozvati događaj u istoj transakciji kao izmjenu.
6. Proba: system admin dodijeli akciju testnoj osobi, koja dobije email i zvono; bez akcije ne dobije ništa.
7. Upisati red u `mapa-prenosa.md`.

| Modul | Akcije starog centra (48) | Šablona u seedu | Šablona u bazi |
|---|---|---|---|
| Račun (2a) | `account_verification`, `password_reset_requested` | 2 | 2 |
| Korisnici (preneseno 23.12.2026) | `password_reset_by_admin` | 1 | 1 |
| Prijave | `orange_status_change`, `blue_status_change`, `comment`, `blue_comment`, `team_invitation`, `blue_registration_status_change` | 11 | 10 |
| Razvoj: mentorstvo | `orange_`/`blue_mentorship_request`, `_accepted` | 4 | 4 |
| Finansije: zahtjevi i ugovori | `orange_`/`blue_payment_request_status_change`, `orange_`/`blue_contract_status_change`, `document_text_changed` | 32 | 52 |
| Finansije: promjene projekta | `date_change_created`/`_approved`/`_rejected`, `orange_`/`blue_rebalance_created`/`_approved`/`_rejected` | 9 | 9 |
| Izvještaji | `orange_`/`blue_report_submitted`/`_approved`/`_rejected` | 6 | 6 |
| Kampanje i donacije | `donation_confirmation_request`, `epotvrda_confirmation_request`, `crowdfunding_campaign_success`/`_failure`, `crowdfunding_report_approved`, `crowdfunding_refund_completed` | 6 | 6 |
| Podsjetnici o realizaciji | `orange_`/`blue_realization_monthly`, `_realization_ending`, `_obligations_reminder` | 0 | 0 |
| Podrška | `support_ticket_created`, `_assigned`, `_status_change` | 0 | 5 |

Bez aktivnog šablona u bazi je 8 akcija: `blue_comment`, `document_text_changed` i šest podsjetnika o realizaciji.
