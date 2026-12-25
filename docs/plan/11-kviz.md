# Kviz

Status: **urađeno 25.12.2026**, osim dijela 7 (Prijave za asistente), koji je odgođen. Šema: `shared/schema/quizzes.table.ts`, konstante: `shared/constants/quiz.const.ts`. Kako radi: `docs/tehnicka-dokumentacija.md`, dio 7, „Kvizovi“.

Stari sistem: Builder › Kviz, javna stranica `/kviz/:slug`, Analitika › Kviz i kviz blok u inline editoru. Pregledano na `origin/development` `210f4a827` (25.12.2026). Od `5c416e3e0` je na kvizu 5 izmjena (`4ccba40b7`, `a6d182de2`, `cb705b78e`, `98bbb2dbd`, `2a1e9f1b2`); sve su ovdje uračunate.

U novom su to dva ekrana u modulu Sadržaj, **Kvizovi** (`/kvizovi`) i **Rezultati kvizova** (`/rezultati-kvizova`), javna stranica `/kviz/:slug` (ista adresa kao u starom, da podijeljeni linkovi rade) i blok „Kviz“ u editoru.

## 1. Šta radi staro

### Tipovi

| Tip | Ponašanje |
|---|---|
| MOB Recruitment | prijava za asistenta ili asistenticu: traži prijavu na račun i izbor banke prije pitanja, posjetilac ga nikad ne može popuniti, objava traži bar jednu banku |
| MOB narandžasti, MOB plavi | razlikuju se samo natpisom i filterom; obični kvizovi, po izboru otvoreni i posjetiocima uz email |

**Prijave za grantove ne zavise od kviza.** Tabele kviza čitaju samo kviz, editor, analitika i odbor. Dio „kviz“ na stranici poziva je prazan (`client/src/pages/ob/call/components/CallPageQuiz.tsx`); kviz na poziv ide kroz blok.

### Uređivanje

`client/src/components/ob/admin/builder/components/quiz/`, `server/services/quizBuilder.service.ts`, `server/routes/quizBuilder.routes.ts`

- **Lista:** naziv, tip, status, da li je otvoren posjetiocima, broj sekcija i pitanja; pretraga po nazivu, filteri tip i status. Radnje: kopiraj javni link (objavljen), izbor banaka (samo recruitment), dupliciraj, objavi, arhiviraj (objavljen), vrati u nacrt (arhiviran), pregled, uredi, obriši.
- **Kviz:** tip i naslov su obavezni; adresa nije obavezna u nacrtu (mala slova, brojevi i crtice, do 255); „Dozvoli popunjavanje nelogovanim korisnicima“ (zadano isključeno, sakriveno za recruitment). Potrebno je bar jedno pitanje.
- **Sekcije:** dodaj, preimenuj, obriši. Redoslijed sekcija i pitanja se ne može mijenjati.
- **Pitanje:** tekst, tip (jedan odgovor ili slobodan tekst), Bodovanje (zadano uključeno), Firewall, Big Five (uključuje Firewall i isključuje Bodovanje). Jedan odgovor traži bar jedan ponuđen odgovor, Big Five bar četiri. Prelaz na slobodan tekst gasi Firewall i Big Five i sakriva odgovore; povratak ih vraća.
- **Odgovor:** tekst, bodovi (cijeli broj od 0), sakrij ili prikaži, gore, dolje, obriši.
- **Rezultati:** naziv, najmanji i najveći zbir (bez preklapanja raspona), opis i tip (Da, Ne, Možda ili bez tipa) nisu obavezni; uz njih stoji najveći mogući zbir.
- **Dupliciranje:** naziv „(kopija)“, nacrt, bez adrese, sa sekcijama, rezultatima i bankama.
- **Zaštita predaja:** kviz s predajama se ne može obrisati, ni pitanje, odgovor ili rezultat koji su u predajama. Tekst i bodovi se mogu mijenjati, a stare predaje tada pokazuju **novi** tekst i bodove uz stari zbir, jer se čitaju iz kviza.

### Bodovanje i eliminacija

`server/services/quizPublic.service.ts`

1. Zbir je zbir bodova svih izabranih odgovora. „Bodovanje“ utiče samo na to da li se bodovi prikazuju uz odgovor, ne na zbir.
2. Firewall: izabran odgovor s 0 bodova. **Dva ili više** takvih odgovora eliminišu osobu.
3. Big Five: izabran **četvrti** odgovor eliminiše odmah.
4. Eliminisana osoba dobija zbir 0 i rezultat čiji raspon sadrži 0. Osobi se ne kaže da je eliminisana.
5. Rezultat je raspon u koji zbir pada; ako ga nema, osoba vidi samo zahvalu.

### Javna stranica

`client/src/pages/PublicQuizPage.tsx`, `server/controllers/quizPublic.controller.ts`

- Otvara se samo objavljen kviz. Redom: prijava (ako posjetioci nisu dozvoljeni), izbor banke (recruitment; zadnji izbor se pamti u browseru), email (posjetilac), pitanja po sekcijama („Korak X od Y“, Nazad, Nastavi, Završi), zahvala s nazivom i opisom rezultata.
- Pitanje s jednim odgovorom je obavezno, slobodan tekst nije (do 5000 znakova). Obaveznost provjerava samo klijent.
- Svi odgovori se šalju jednom, na kraju.
- **Ponovno popunjavanje je dozvoljeno bez ograničenja**: ko je već popunio, vidi datum i rezultat uz „Popuni ponovo“, a svako slanje je novi pokušaj. Posjetilac s istim emailom vidi samo datum.
- Email koji pripada računu vodi na prijavu (provjera samo na klijentu).
- Granice: slanje 60 na 10 minuta (osoba, inače IP), provjera emaila 10 u minuti po IP adresi.

### Rezultati

`client/src/features/ob-analytics-quiz-results/`, `server/services/quizSubmissionsAdmin.service.ts`, `server/helpers/quizSubmissionsExcel.helper.ts`

- Izbor kviza, tip korisnika (prijavljeni ili posjetioci) i rezultat (Da, Možda, Ne). Kolone: osoba, email, pokušaj, zbir, rezultat, datum; 20 po stranici, najnovije prvo.
- Predaja: podaci osobe, banka, pokušaj, zbir, rezultat i svi odgovori s bodovima i oznakom Firewall; PDF.
- Analitika: po pitanju broj odgovora, a po odgovoru broj i postotak od onih koji su odgovorili.
- Excel: list „Rezultati“ (red po predaji, kolona po pitanju) i list „Analitika“; najviše 50.000 redova.

### Šta je u starom mrtvo ili sakriveno

| Dio | Stanje |
|---|---|
| Kviz na `/ob/landing-a` | prikazivao se do 3.3.2026 (`QUIZ_DEADLINE` u `LandingA.tsx`); danas se ne prikazuje, a na glavnom landingu ga nema |
| Čekanje od 30 minuta, nastavak nedovršenog kviza, zabrana poslije odluke | postoji samo u tom sakrivenom toku |
| `result_expire` | upisuje se (30 minuta poslije predaje), niko ga ne čita |
| `utm_*`, `channel_owner` | kolone postoje, nijedan klijent ih ne šalje |
| `landing_url` | uvijek ista konstanta, i kad je kviz popunjen preko javnog linka |

## 2. Akcije (katalog prava)

| Ključ | Šta dozvoljava |
|---|---|
| `kvizovi.pregled` | lista, kviz s bodovima, rezultatima i bankama |
| `kvizovi.uredi` | novi kviz, izmjena, dupliciranje, izbor banaka |
| `kvizovi.objavi` | objava, arhiviranje i vraćanje u nacrt |
| `kvizovi.obrisi` | brisanje kviza bez predaja |
| `rezultati-kvizova.pregled` | predaje, odgovori jedne osobe, analitika |
| `rezultati-kvizova.izvezi` | Excel i PDF jednog popunjenog kviza |

Rezultati su poseban ekran jer sadrže lične podatke: ko pravi kviz, ne mora ih vidjeti. Ko bira kviz za blok, treba samo akciju uređivanja stranica ili članaka. U starom su jedna dozvola pokrivala uređivanje, a druga čitanje.

## 3. Baza

| Tabela | Kolone |
|---|---|
| `quizzes` | `title`, `type`, `slug`, `is_anonymous_allowed`, `status`, `version`, audit, brisanje |
| `quiz_banks` | `quiz_id`, `bank_id`, ko i kada |
| `quiz_steps` | `quiz_id`, `position`, `title` |
| `quiz_questions` | `step_id`, `position`, `text`, `type`, `is_scoring`, `is_firewall`, `is_big_five` |
| `quiz_answers` | `question_id`, `position`, `text`, `score`, `is_visible` |
| `quiz_results` | `quiz_id`, `name`, `min_score`, `max_score`, `description`, `type` |
| `quiz_submissions` | `quiz_id`, `user_id` ili `email`, `attempt_number`, `bank_id`, `total_score`, `result_id`, `created_at` |
| `quiz_submission_answers` | `submission_id`, `question_id`, `question_text`, `answer_id`, `answer_text`, `answer_score`, `free_text` |

- **Jedna tabela predaja** umjesto dvije: tačno jedno od `user_id` i `email` je upisano (CHECK), pa lista, analitika i Excel imaju jedan upit.
- **Izmjena kviza ne mijenja stare predaje:** tekst pitanja, tekst odgovora i bodovi se prepisuju u predaju. Analitika i dalje broji po ID-u pitanja i odgovora. Naziv i tip rezultata te oznake pitanja čitaju se iz kviza, kao u starom.
- `bank_id` na predaji zamjenjuje `mob_recruitment_applications`: predaja i izbor banke nastaju u istom upisu, pa ne može ostati predaja bez prijave.
- Baza sama odbija: objavljen kviz bez adrese, recruitment otvoren posjetiocima, zauzetu adresu, Big Five bez Firewalla ili s bodovanjem, odgovor koji ne pripada pitanju, isti broj pokušaja dvaput i brisanje pitanja, odgovora i rezultata koji su u predajama. Sam kviz se briše preko `deleted_at`, pa to pravilo provjerava server: brisanje i predaja zaključaju isti red kviza u svojoj transakciji (predaja dijeljeno, da osobe ne čekaju jedna drugu).
- Kviz se čuva kao cjelina (sekcije, pitanja, odgovori i rezultati u jednom zahtjevu), uz `version` i 409. Izbor banaka se čuva zasebno, uz istu verziju.
- Preklapanje raspona, bar jedno pitanje, bar jedan (Big Five četiri) odgovora i banka iz ponude kviza provjerava server.

## 4. API

| Metoda i putanja | Akcija |
|---|---|
| `GET /api/quizzes` | `kvizovi.pregled` |
| `POST /api/quizzes` | `kvizovi.uredi` |
| `GET /api/quizzes/:id` | `kvizovi.pregled` |
| `PUT /api/quizzes/:id` | `kvizovi.uredi` |
| `DELETE /api/quizzes/:id` | `kvizovi.obrisi` |
| `PUT /api/quizzes/:id/status` | `kvizovi.objavi` |
| `POST /api/quizzes/:id/duplicate` | `kvizovi.uredi` |
| `PUT /api/quizzes/:id/banks` | `kvizovi.uredi` |
| `GET /api/quiz-bank-options` (`quizId` je obavezan: aktivne banke i one koje kviz već ima) | `kvizovi.uredi` |
| `GET /api/quiz-options` (objavljeni, za blok) | uređivanje javnih stranica, pravnih stranica ili članaka |
| `GET /api/quiz-submission-quizzes` (izbor kviza na ekranu rezultata) | `rezultati-kvizova.pregled` |
| `GET /api/quiz-submissions?quizId=` | `rezultati-kvizova.pregled` |
| `GET /api/quiz-submissions/:id` | `rezultati-kvizova.pregled` |
| `GET /api/quiz-submission-stats?quizId=` (analitika po pitanju) | `rezultati-kvizova.pregled` |
| `GET /api/quiz-submission-export?quizId=` (Excel, isti filteri kao lista) | `rezultati-kvizova.izvezi` |
| `GET /api/quiz-submissions/:id/pdf` (PDF jednog popunjenog kviza) | `rezultati-kvizova.izvezi` |
| `GET /api/public-quizzes/:slug` | javno |
| `POST /api/public-quizzes/:slug/email-check` | javno |
| `POST /api/public-quizzes/:slug/submissions` | javno |

**Javni odgovor** ima verziju, naslov, sekcije, tekst i tip pitanja, vidljive odgovore (ID i tekst), banke za izbor i, za prijavljenu osobu, datum i rezultat (naziv i opis) zadnje predaje. Ne sadrži bodove, zbir, tip rezultata, raspone ni oznake Bodovanje, Firewall i Big Five. Sakriveni odgovori se ne šalju.

**Server pri predaji** provjerava da je kviz objavljen i da ga je osoba popunila u zadnjoj verziji, da pitanja i odgovori pripadaju kvizu i da su vidljivi, da su odgovorena sva obavezna pitanja, da je banka među ponuđenim i aktivna, i broji pokušaj (`server/rate-limit`) prije ostalih provjera.

## 5. Razlike prema starom

| Staro | Novo | Razlog |
|---|---|---|
| Dvije tabele predaja, prijava za asistenta u trećoj, bez zajedničke transakcije | Jedna tabela, jedan upis | nema polovičnih prijava; jedan upit |
| Izmjena kviza mijenja prikaz starih predaja | Tekst i bodovi iz trenutka predaje | predaja mora pokazati ono što je osoba vidjela |
| Zbir i tip rezultata su u javnom odgovoru, a stranica ih ne prikazuje | Ne šalju se | otkrivaju bodovanje |
| Obavezna pitanja provjerava samo klijent | I server | pravilo 4 |
| Banka iz zahtjeva se ne provjerava | Mora biti u ponudi kviza i aktivna | isto |
| Provjera emaila vraća datum popunjavanja | Samo da je kviz već popunjen | posjetilac može upisati tuđi email |
| Email koji ima račun zaustavlja samo klijent | I server (409) | isto pravilo na oba mjesta |
| Recruitment se može objaviti bez adrese | Adresa je obavezna za objavu (potvrdila vlasnica 25.12.2026) | bez kviza na landingu takav se ne bi mogao otvoriti |
| Adresa smije imati duple i rubne crtice | Zajednički `SLUG_PATTERN` ih ne prima; adresa u novom kvizu prati naslov dok je osoba ne promijeni | isto pravilo kao pozivi |
| Rezultati se čuvaju zasebno, poslije kviza | Dio forme kviza | jedno čuvanje, jedna verzija |
| Izmjena kviza tokom popunjavanja se ne prepoznaje | 409, učitava se novi kviz, a odgovori koji postoje ostaju | osoba mora vidjeti pitanja na koja odgovara |
| Zadnje čuvanje prepisuje tuđe | Verzija i 409 | dvije osobe ne smiju jedna drugoj obrisati izmjenu |
| Status se bira i u formi, i radnjama u listi | Samo iz pregleda kviza | objava je zasebna akcija |
| Pitanje se uređuje u istoj formi | U svom prozoru („Primijeni“), a kviz se čuva cijeli | duga forma na telefonu |
| Brisanje stavke koja je u predajama odbija server | Forma ga ni ne nudi, a server odbija | osoba ne gubi unos |
| Posjetilac vidi datum ranijeg popunjavanja; prijavljena osoba ima i dugme „Zatvori“ | Bez datuma i bez „Zatvori“ | email može upisati bilo ko; browser zatvara samo karticu koju je otvorila skripta |
| PDF pravi Chromium, s oznakom „Završeno“ i linkom na profil osobe | `pdfkit`, isti podaci i odgovori bez to dvoje | sačuvane su samo završene predaje, a javnog profila još nema |
| Objavljenom recruitment kvizu se mogu skinuti sve banke | Odbija se | niko ga ne bi mogao popuniti |
| Kviz bez pitanja se ne vidi u listi | Vidi se svaki | sakriven red izgleda kao obrisan |
| Lista bez stranica; predaje bez pretrage i datuma | Paginacija, pretraga (naziv; ime, email), datum od–do, filter banke | pravilo za liste |
| Tekstovi bez gornje granice | Granice iz `quiz.const.ts` | zaštita baze i prikaza |

## 6. Ne ulazi u ovaj modul

| Dio | Razlog |
|---|---|
| Kviz na `/ob/landing-a` i njegovi događaji za Tag Manager | u starom sakriven od 3.3.2026; landing isti kviz može dobiti kroz blok |
| UTM, `channel_owner`, `landing_url`, `landing_type`, `result_expire`, status `pending` | u starom se ne pune ili se ne čitaju |
| Prijave za asistente u odboru | odgođeno (dio 7) |
| Obavijesti | staro ih za kviz ne šalje |

## 7. Prijave za asistente (ekran odbora)

**Odgođeno 25.12.2026 (vlasnica):** ne radi se uz kviz.

Stari kod: `client/src/components/ob/odbor/tabs/team/RezultatiKviza.tsx`, `components/quiz/*`, `server/services/quiz.service.ts`.

**Kako radi staro:** lista predaja recruitment kviza s rezultatom „Da“ (osoba, status, banka, datum), detalj s ličnim podacima i odgovorima, odluka Prihvati ili Odbij samo jednom. Odluka samo upisuje status, ko i kada: ne dodaje osobu u tim i ne šalje obavijest. **Nije ograničeno po banci ni godini:** svaka uloga odbora vidi prijave svih banaka.

**Šta bi tačno tražio u novom:**

1. Ekran `prijave-asistenata` s `isBankScoped: true` i akcijama `prijave-asistenata.pregled` i `prijave-asistenata.odluci`. To bi bio prvi ekran s opsegom banke, pa paketi uloga prvi put dobijaju akcije.
2. Helper koji daje banke i godine na kojima osoba ima akciju. Danas ga nema: `can()` u `server/modules/access/access.service.ts` ne prima banku, a plan ga ostavlja za prvu takvu akciju (`05-banke.md`, dio 6).
3. Godinu prijave. Staro je nema; mora se odrediti jer opseg važi po banci i godini.
4. Kolone odluke na `quiz_submissions`: status, ko i kada.

Podaci se ne gube ako ekran dođe kasnije: predaja od početka čuva osobu, banku, rezultat i vrijeme.

**Zašto zaseban korak:** helper za opseg mijenja jezgro prava i treba i modulu Prijave.

## 8. Zavisi od drugih

| Šta | Od čega |
|---|---|
| Povratak na kviz poslije prijave i registracije (i popunjen email) | urađeno uz kviz kao opšti dio modula `auth` (`useReturnAfterSignIn.ts`) |
| Excel | `exceljs`, ista biblioteka kao u starom; ranjive zavisnosti `unzipper` i `uuid` su podignute kroz `overrides` u `package.json` |
| PDF | `pdfkit`: bez Chromiuma na serveru, MIT, održava se i `npm audit` ne javlja ranjivosti. `pdfmake` je omotač oko njega i donio bi još jednu zavisnost, a raspored je jednostavan |
| Kviz u člancima i na stranicama banaka | blok je zajednički, pa radi čim te stranice koriste isti editor |

## 9. Koraci

Koraci 1–6 su urađeni; od koraka 7 ostaju recenzenti.

| # | Šta | Gotovo kad |
|---|---|---|
| 1 | Zajednička osnova: šema, migracija, katalog, adrese, ključevi grešaka | `npm run check` prolazi, migracija isprobana lokalno |
| 2 | Server i ekran Kvizovi: lista, forma, status, dupliciranje, banke, brisanje | osoba s akcijom napravi i objavi kviz, bez nje 403; istovremena izmjena 409 |
| 3 | Bodovanje i eliminacija kao čista funkcija s testovima | pokrivena sva pravila iz dijela 1 |
| 4 | Javna stranica i predaja | sva tri tipa, prijavljena osoba i posjetilac, ponovno popunjavanje; javni odgovor bez bodova |
| 5 | Blok „Kviz“ u editoru, isti prikaz kao stranica | dodaje se, bira i prikazuje na javnoj stranici |
| 6 | Ekran Rezultati kvizova: lista, predaja, analitika, Excel, PDF | izmjena kviza ne mijenja staru predaju |
| 7 | Recenzenti, 1280 i 390 px, tehnička dokumentacija, mapa prenosa, mapiranje za uvoz | nema otvorenih nalaza |

## 10. Mapiranje za uvoz

Upisano u `uvoz-podataka.md`, dio 3 (modul „Kviz“).
