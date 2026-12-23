# Faza 2: obavijesti (notifikacijski centar)

23.12.2026. Podjela na 2a i 2b je potvrđena 23.12.2026; prije koda još treba potvrditi ekrane i ključeve akcija (dio 6). Tvrdnje o starom sistemu su iz `origin/development` na `5c416e3e0`; putanje su relativne na stari repo.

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

## 2. Šta novi sistem danas stvarno šalje

Dva emaila: kod za potvrdu računa i kod za novu lozinku. Oba:
- idu odmah, bez reda i ponavljanja;
- imaju samo jednog primaoca, osobu na koju se odnose;
- nemaju zvono ni u starom sistemu.

Tekstovi su u kodu (`server/notifications/templates/`). Ako slanje ne uspije, to piše samo u konzoli servera.

Zato red za slanje, zvono, postavke obavijesti i primaoci po akcijama danas ne bi imali nijednog korisnika. Ne bismo ih mogli ni provjeriti na stvarnom slučaju.

## 3. Faza 2 u dva dijela

| Dio | Kada | Šta ulazi |
|---|---|---|
| **2a** | odmah poslije faze 1 | Šabloni (uređivanje teksta dva emaila) i Dnevnik slanja |
| **2b** | s prvim modulom koji šalje obavijest o radu u aplikaciji | događaji u transakciji, red s ponavljanjem, primaoci po akcijama, zvono i stranica Obavijesti, postavke osobe, novi šabloni i statusi, Izgled emaila |
| **Uz svoj modul** | kasnije | podsjetnici o realizaciji uz grantove; ostale akcije svaka uz svoj modul |
| **Prije puštanja u rad** | uz Brevo listu | Analitika, jer traži pravi Brevo nalog |

Ništa iz starog centra se ne gubi, samo svaki dio dolazi kad ga nešto koristi. Ovo zamjenjuje dogovor od 22.12. („prenosi se u komplet“).

## 4. Dio 2a

### Tabele

| Tabela | Kolone | Pravila |
|---|---|---|
| `notification_templates` | `id`, `action`, audit kolone | jedan šablon po akciji; `action` iz konstante (CHECK) |
| `notification_template_texts` | `template_id`, `locale`, `subject`, `body_html`, audit kolone | jedan red po šablonu i jeziku; danas već imamo tekst na `bs` i `en` |
| `notification_emails` | `id`, `action`, `template_id`, `user_id`, `email`, `subject`, `body_html`, `status`, `last_error`, `provider_message_id`, `sent_at`, `created_at` | dnevnik: jedan red po emailu; kod je uvijek maskiran; `status`: šalje se, poslano, neuspjelo |

- U 2b `notification_templates` dobija naziv, primaoce i status, a `notification_emails` vezu na događaj i pokušaje slanja. Postojeći redovi ostaju.
- Dnevnik se briše poslije 6 mjeseci, u postojećem satnom poslu za čišćenje.
- Kad dođe brisanje osobe, njeni emailovi u dnevniku se anonimiziraju zajedno s njenim podacima.

### Kako radi slanje

1. `notify(akcija, podaci)` ostaje jedini ulaz; pozivi u modulu za račun se ne mijenjaju.
2. Server učita šablon, upiše red u dnevnik s maskiranim kodom i pošalje pravi email.
3. Ishod (poslano ili greška) upisuje se u isti red. Red koji ostane „šalje se“ poslije pada servera prelazi u „neuspjelo“.

**Email o računu mora uvijek otići.** U starom sistemu registracija prestane slati kod ako za akciju nema aktivnog šablona; server to samo upiše kao upozorenje. U novom početni tekst stoji u kodu, a start servera dopunjava šablon koji nedostaje, kao što već radi s katalogom akcija. Šablon za račun se može mijenjati, ali ne i ugasiti.

### Ekrani

| Ekran | Adresa | Akcije u katalogu |
|---|---|---|
| Šabloni obavijesti | `/sabloni-obavijesti` | `sabloni-obavijesti.pregled`, `sabloni-obavijesti.uredi` |
| Dnevnik slanja | `/dnevnik-slanja` | `dnevnik-slanja.pregled` |

- Prijedlog su dva ekrana umjesto jednog s tabovima, jer dnevnik sadrži email adrese.
- **Otvoreno, odlučuje vlasnica prije početka:** ko vidi ove ekrane. Dok ne odluči, vidi ih samo system admin, kao i ostale sistemske ekrane.
- „Pošalji ponovo“ dolazi u 2b. Kod se ne može ponoviti, jer je u bazi samo maskiran.

**Šabloni:** lista s pretragom, uređivanje naslova i teksta, pregled emaila s primjerom, „Vrati početni tekst“.
- Podaci koje upisuje sistem (ime, kod, rok) su zaključana polja u tekstu, kao u novom ekranu finansija u starom sistemu. Tako se ne može napraviti polomljena varijabla.
- Kod je obavezan: šablon bez njega se ne može sačuvati.
- Uređuje se bosanski tekst. Engleski ostaje iz koda dok ne dođe prebacivanje jezika.
- Server čisti HTML i dozvoljava samo osnovno oblikovanje.
- Ako je neko drugi u međuvremenu sačuvao isti šablon, izmjena se ne prepisuje, nego se prikaže poruka (409).

**Dnevnik:** lista s filterima akcija, ishod i datum od–do, pretraga po emailu i imenu, pregled poslanog emaila s maskiranim kodom i greška slanja.

### Koraci

| # | Šta | Gotovo kad |
|---|---|---|
| 1 | konstante, šema, migracija, početni tekstovi iz koda | server na praznoj bazi sam upiše oba šablona |
| 2 | slanje iz baze i upis u dnevnik | registracija šalje isti email kao danas, a u dnevniku nema koda |
| 3 | API i ekran Šabloni obavijesti | izmijenjen tekst vidi se u sljedećem emailu |
| 4 | API i ekran Dnevnik slanja | neuspjelo slanje vidi se s razlogom |
| 5 | recenzenti, Fable provjera, tehnička dokumentacija | nema otvorenih nalaza |

Koraci 3 i 4 mogu ići paralelno, dva agenta u odvojenim kopijama. Koraci 1 i 2 idu prvi, jer ih oba koriste.

## 5. Dio 2b: odluke koje već važe

- Primaoci su osobe koje imaju akciju na banci za tu godinu, ne uloge. Zato 2b traži modul Banke (`bank_team` i `user_banks`, kroz zajednički helper) ako obavijest ide timu ili odboru banke.
- Uz to ostaju primaoci iz samog događaja: autor, tim, pozvana osoba, donator.
- Događaj se upisuje u istoj transakciji kao izmjena, pa obavijest ne može otići za nešto što nije sačuvano.
- Ključevi akcija ostaju isti kao u starom centru, da šabloni mogu doći s uvozom. Stare šablone treba pri uvozu prevesti: primaoci su stare uloge, a HTML ima više oblikovanja nego što novi editor dozvoljava.
- Zvono koristi kolačić sesije pri spajanju (`02-korak-2-racun.md`, dio 2). Isti kanal može javiti i promjenu prava, što je tamo otvoreno pitanje.
- Uređivanje tekstova za finansije (grana `feature/finance-notifications`) u novom ne treba poseban ekran, ali traži pravo ograničeno na određene akcije. To se rješava kad dođu Finansije.

## 6. Treba potvrditi

1. Dva ekrana i ključevi akcija iz dijela 4. Ključ akcije se poslije ne preimenuje.
