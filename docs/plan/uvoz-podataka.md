# Uvoz podataka iz starog sistema

Uvoz je etapa 5 (`00-redoslijed-razvoja.md`), poslije svih modula. Do tada se ovdje samo bilježe odluke i mapiranje tabela; kod, kolone i skripta za uvoz ne prave se ranije. Izuzetak su banke: njihova skripta je napravljena 23.12.2026 na zahtjev korisnice, da se radi sa stvarnim bankama (dio 4).

Staro stanje je provjereno u kodu na `development`, commit `5c416e3e0` (23.12.2026), a banke (dio 4) na `82c0051f8`. Osim iznosa narandžastih grantova (dio 4), stvarni podaci u staroj bazi nisu pregledani, pa se ne zna koliko redova pogađa koji problem.

## 1. Odlučeno

| Tema | Odluka | Izvor |
|---|---|---|
| Način | Novi sistem kreće prazan; stari se uvozi kasnije, jednom skriptom | `01-faza-1-temelj.md` |
| Veza sa starim redom | `legacy_id` se dodaje tek s uvozom, u njegovoj migraciji | `01-faza-1-temelj.md`, dio 4 |
| Lozinke | bcrypt hashevi se prenose i lozinka ostaje ista; WordPress `$P$` hashevi traže reset | `01-faza-1-temelj.md`, dio 4 |
| Datum rođenja | Stari profil ima samo godinu (`birth_year`); osoba dopunjava datum pri prvoj prijavi | `01-faza-1-temelj.md`, dio 2 |
| Asistent, koordinator, voditelj, savjetnik | Prenose se u tim banke | `01-faza-1-temelj.md`, dio 4 |
| Ostale uloge (komisija, OOG, OB admin…) | Ne prenose se; admin bira koji paket svaka dobija | `01-faza-1-temelj.md`, dio 4 |
| Historija pristupa | `user_access_history` ide u `access_audit` | `01-faza-1-temelj.md`, dio 4 |
| Šabloni obavijesti | Prenose se; tekst i HTML ostaju isti, a primaoci se prevode iz uloga u akcije | `03-faza-2-obavijesti.md`, dio 5 |
| Izmjene u starom sistemu | Još jedan pregled `development` pred uvoz | `mapa-prenosa.md` |

## 2. Rješenja za podatke koji ne odgovaraju novoj šemi (potvrđeno 23.12.2026)

### Koga gledamo

- Gledaju se samo osobe s aktivnim računom (`users.status` aktivan, `deleted_at` prazan) i zapisanom prijavom od **1.1.2026** (`users.last_login_at`).
- Podaci ostalih osoba se ne pregledaju i ne analiziraju. Isti filter ide u svaki upit nad kopijom stare baze, i u brojanje problema.
- Ostali računi će vjerovatno postati obrisani (nije konačno, vidi „Još otvoreno“).

Pravila ispod važe za osobe koje gledamo: ništa se ne izmišlja (nema 1. januara ni „nepoznato“), a osoba sama dopuni šta fali pri prvoj prijavi. Promjene šeme i popunjavanje postojećim podacima prave se tek uz uvoz; ekran za račune bez profila je napravljen ranije (vidi „Aplikacija“).

### Nepotpuni profili

U starom `individual_profiles` telefon, grad, godina rođenja, spol i grupe mogu biti prazni, a pun datum rođenja ne postoji.

**Baza**
- `user_profiles` dobija `completed_at` i `birth_year`; telefon, grad, datum rođenja, spol i grupe smiju biti prazni.
- CHECK: ako je `completed_at` upisan, sva obavezna polja su popunjena. Nova registracija ga upisuje odmah, pa za nove osobe pravila ostaju stroga.
- `birth_year` čuva staru godinu, da izvještaji po dobi rade i za osobe koje se nikad ne prijave.
- Neispravna vrijednost ostaje prazna, a original ide u izvještaj uvoza. Nepoznata grupa se ne pretvara u `none`.

**Aplikacija**
- Poslije prijave se otvara „Dopuni podatke“, s popunjenim postojećim podacima i istim pravilima kao u registraciji (ista zod shema).
- Dok se podaci ne dopune, server dozvoljava samo taj ekran i odjavu.
- **Napravljeno 24.12.2026** za račun bez profila (probno uvezeni računi i računi koje pravi system admin): ekran, zabrana na serveru i upis. Popunjavanje postojećim podacima, `completed_at` i `birth_year` dolaze s konačnim uvozom, jer do tada nema djelimičnih profila.

### Ostalo

| Problem | Rješenje |
|---|---|
| Ime je u starom jedno polje (`users.name`) | Prva riječ je ime, ostatak prezime; osoba potvrđuje na ekranu „Dopuni podatke“. Ako je samo jedna riječ, prezime je prazno do dopune, što baza dozvoljava samo uvezenim računima |
| Nedostaje datum prihvatanja uslova ili politike privatnosti | Postojeći datum se prenosi; ako ga nema, polje je prazno (samo uvezeni računi) i osoba prihvata na istom ekranu |
| Isti email s različitim velikim i malim slovima | Skripta pravi spisak, admin potvrđuje spajanje, pa se svi podaci vežu za jedan račun. Bez potvrde nema spajanja |
| Obrisani računi (`deleted_<id>@deleted.local`) | Uvoze se kao obrisani i anonimni, da stare prijave i isplate ostanu povezane |
| Lozinka `$2y$` (WordPress) | Oznaka se mijenja u `$2b$`: algoritam je isti, a naša biblioteka `bcrypt` odbija `$2y$` (provjereno probom 23.12.2026) |
| Lozinka `$P$`, nepoznat oblik ili bez lozinke | Upisuje se hash nasumične vrijednosti; osoba koristi „Zaboravljena lozinka“ |
| `access_audit` nema vrstu za stare zapise | Jedna nova vrsta za uvezene zapise; stara radnja i podaci idu u `details` |
| Fajlovi u Replit Object Storage (dva bucketa) | Kopiraju se u novo skladište; baza čuva ključ fajla, ne punu adresu. Provjeravaju se broj i veličina |
| Stare tabele bez modula u novom sistemu | Ne uvoze se; čuva se šifrirana kopija cijele stare baze |

### Još otvoreno

- Računi bez prijave od 1.1.2026: da li postaju obrisani i šta ostaje uz njihove stare prijave, ugovore i isplate. Prijedlog: obrisani i anonimni, kao i računi obrisani u starom sistemu, da zapisi i iznosi ostanu povezani.
- Osobe koje koriste sistem, a `last_login_at` to ne pokazuje: kolona se upisuje samo pri prijavi lozinkom, dok se sesija od 30 dana produžava bez upisa. Prijedlog: računa se i osoba s važećom sesijom (`refresh_tokens`).
- Koje skladište fajlova: bira se zajedno sa serverom.
- Koji paket dobija koja stara uloga i permisija: admin, kad paketi budu napravljeni. Asistent, koordinator, voditelj i savjetnik se ne mapiraju: idu u tim banke i paket dobijaju kroz ulogu.
- Koliko osoba ima koji problem: broji se na kopiji stare baze, prije pisanja skripte, samo za osobe koje gledamo.

## 3. Mapiranje tabela

Kad se modul završi, njegov vlasnik ovdje dodaje red za svaku staru tabelu tog modula. Tabela koja se ne uvozi također dobija red, s razlogom.

| Modul | Stara tabela | Nova tabela | Pretvaranje | Status |
|---|---|---|---|---|
| Račun | `users` | `users` | podjela imena, email malim slovima, izbor hasha (`password_hash` ili `wordpress_password_hash`); `notif_in_app` i `notif_email` se prenose | pravila potvrđena (dio 2) |
| Račun | `individual_profiles` | `user_profiles` | telefon u oblik `+387…`, `lnob_categories` → `social_categories` | pravila potvrđena (dio 2) |
| Prava | `user_permissions` | `user_packages` | admin bira paket za svaku staru ulogu i permisiju, osim 4 uloge tima | mapiranje nije napravljeno |
| Prava | `user_access_history` | `access_audit` | stari podaci u `details` | pravila potvrđena (dio 2) |
| Javne stranice | `page_content_blocks` | `page_contents` | red stranice `/ob` → landing, a pravnih na `terms-of-use` i `privacy-policy`: stari blokovi u nove vrste, HTML tekst u stablo, slike u novo skladište, boje se prenose tačno; ostale stranice (pozivi, članci, rezultati) mapira njihov modul | djelimično (landing i pravne) |
| Članci | `categories` | `article_categories` | ikona iz naziva komponente u ključ (`BookOpen` → `book-open`), prazan opis i ikona u `null`; provjeriti nazive koji se razlikuju samo u kvačicama | zapisano |
| Članci | `articles` | `articles` | `cover_image_url` → slika u novom skladištu s dimenzijama; `content_page_id` se ne prenosi; provjeriti tekst duži od novih granica i slug s dvostrukom crticom | zapisano |
| Članci | `article_categories` | `article_category_links` | isti naziv, drugo značenje: stara tabela je veza članka i kategorije | zapisano |
| Članci | `page_content_blocks` (red `articles-<slug>`) | `article_pages` | blokovi u nove vrste, HTML u stablo, slike u novo skladište; redovi s `__orphan-` u ključu se ne prenose. Detalji: `09-clanci.md`, „Uvoz starih podataka“ | zapisano |
| Banke | `youth_banks` | `banks` | dio 4 | zapisano |
| Banke | `youth_bank_years` | `bank_years`, `bank_year_grants`, `bank_year_budgets` | dio 4; logotipi u `bank_year_logos` | provjereno s tabelama; fajlovi logotipa se još ne prenose |
| Banke | `ob_committee_assignments` | `bank_team`, `user_banks` | dio 4 | zapisano; provjerava se kad tabele budu napravljene |
| Sigurnost | `ip_blocks`, `ip_exceptions` | `ip_blocks`, `ip_exceptions` | adresa ili opseg u CIDR zapis; istekle blokade se ne prenose | zapisano |
| Sigurnost | `geo_allowed_countries` | `allowed_countries` | kod zemlje; stara lista zamjenjuje početnu | zapisano |
| Sigurnost | `blocked_domains` | `blocked_email_domains` | dodaju se domeni kojih nema, s razlogom | zapisano |
| Kviz | `quizzes` | `quizzes` | `mob_recruitment` → `recruitment`, `mob_orange` → `orange`, `mob_blue` → `blue`; `allow_anonymous` → `is_anonymous_allowed` (za izbor asistenata uvijek isključeno). Adresa koja ne prolazi `SLUG_PATTERN` (npr. dupla ili rubna crtica) ide u izvještaj uvoza, jer promjena adrese gasi podijeljene linkove. Objavljen kviz bez adrese dobija adresu ili ide u nacrt | zapisano; stvarni podaci nisu pregledani |
| Kviz | `quiz_steps`, `quiz_questions`, `quiz_answers` | isto | `step_number` i `order_number` → `position`; pitanje sa slobodnim tekstom čiji su svi odgovori sakriveni zadržava ih sakrivene; negativni bodovi i predugi tekstovi idu u izvještaj uvoza | zapisano; stvarni podaci nisu pregledani |
| Kviz | `quiz_results` | `quiz_results` | isto; preklopljeni rasponi idu u izvještaj uvoza | zapisano; stvarni podaci nisu pregledani |
| Kviz | `quiz_youth_banks` | `quiz_banks` | veza na uvezenu banku | zapisano; stvarni podaci nisu pregledani |
| Kviz | `quiz_submissions` | `quiz_submissions` | samo završene (bez `pending`); `completed_at` → `created_at`; `approved` i `rejected` čekaju kolone odluke (`11-kviz.md`, dio 7) | zapisano; stvarni podaci nisu pregledani |
| Kviz | `anonymous_quiz_submissions` | `quiz_submissions` | email malim slovima; pokušaji se ponovo broje gdje se emailovi spoje | zapisano; stvarni podaci nisu pregledani |
| Kviz | `quiz_submission_answers`, `anonymous_quiz_submission_answers` | `quiz_submission_answers` | tekst i bodovi iz trenutnog kviza, jer stari iz vremena predaje nisu sačuvani | zapisano; stvarni podaci nisu pregledani |
| Kviz | `mob_recruitment_applications` | `quiz_submissions.bank_id` | ko je i kada odlučio čeka `11-kviz.md`, dio 7; ostale kolone se ne prenose jer se u starom ne pune ili ne čitaju | djelimično |

Uloga se u starom čuva i u `users.role` i `users.secondary_role`, pa mapiranje na pakete mora obuhvatiti i njih.

## 4. Banke: kako se prenose podaci

Upisano 23.12.2026, prema starom kodu na `82c0051f8` i planu `05-banke.md`. Tabele za banke, godine, grantove i budžet postoje, i mapiranje je s njima provjereno. Tabela logotipa postoji od 25.12.2026, a skripta ih još ne prenosi (vidi „Logotipi“). Od stvarnih podataka provjereni su samo narandžasti iznosi i raspon godina (2024–2026); ostalo nije pregledano.

### Kako se pokreće

Skripta `server/import/banks/` prenosi banke, godine, grantove i budžet. Radi na lokalnoj bazi, a na zajedničkoj testnoj samo uz potvrdu njenim nazivom (`CONFIRM_DATABASE=mob-test npm run import:banks -- …`); nikad uz `NODE_ENV=production`. Staru bazu nikad ne otvara.

1. Na staroj bazi pokrenuti upit `server/import/banks/export.sql` (samo čita). Rezultat je jedno polje s JSON-om; sačuvati ga u fajl **izvan projekta**, npr. `~/mob-uvoz/banke.json`, jer sadrži imena, telefone i emailove.
2. Proba, bez upisa: `npm run import:banks -- ~/mob-uvoz/banke.json`
3. Upis: `npm run import:banks -- ~/mob-uvoz/banke.json --upisi`

- Izvještaj se ispiše i sačuva pored fajla (`izvjestaj-banke.txt`): brojevi, šta nije uvezeno i zašto, šta treba provjeriti i kako je svaki naziv prenesen.
- Red koji ne prolazi pravila ne uvozi se. Ispravi se u starom sistemu, pa se izvoz i uvoz ponove.
- Ponovni uvoz dodaje samo ono čega nema (banka po `banks.legacy_id`, godina po banci i godini). Izmjene napravljene u novom sistemu ne dira, pa ni kasnije izmjene iz starog ne stižu do već uvezenih redova; razlike po godini navodi izvještaj.
- Izvještaj navodi i sve uvezene nazive, da se nađe red koji nije prava banka ili ima status u nazivu; skripta ga ne odbija, samo upozori kad naziv ne počinje s „Omladinska banka“ ili mjesto ima zagradu, broj ili crticu s razmacima.

**Redoslijed:** `banks` → `bank_years` → grantovi i budžet → logotipi → tim i dodjele (poslije osoba).

Stari ID banke ostaje u `banks.legacy_id`, a veza preko njega treba svim kasnijim modulima, jer stare permisije pokazuju na banku slugom (`slug` ili `slug:godina`), a neki stari redovi ID-em. `slug` je u izvozu od 25.12.2026, da dio adrese ostane isti; stari izvoz bez njega se mora napraviti ponovo.

### `youth_banks` → `banks`

| Staro | Novo | Pretvaranje |
|---|---|---|
| `name` | `place` | skida se „Omladinska banka“ s početka; višak razmaka se briše; najviše 100 znakova (staro do 255) |
| `slug` | `slug` | isti ako je ispravnog oblika (mala slova bez kvačica, brojevi i pojedinačne crtice); inače se pravi iz mjesta i ide u izvještaj. Ako ga u novom sistemu već ima druga banka, red se odbija |
| `prefix` | `municipality_type` | Grad → `city`, Opština → `opstina`, Općina → `opcina`; prazno ili drugo se ne pogađa, nego admin odredi |
| `ob_id` | `code` | bez razmaka na krajevima, velikim slovima; prazno → `NULL` |
| `status` | `status` | „aktivna“ i „active“ → `active`; „neaktivna“ → `inactive`; „u pripremi“ i „u_pripremi“ → `in_preparation`; prazno → `in_preparation` (tako ga čita i stara forma); ostalo u izvještaj |
| `foundation_year` | `founded_year` | izvan 1990–2100 → prazno i u izvještaj |
| `address` | `address` | najviše 1000 znakova |
| `created_at`, `updated_at` | isto | `created_by` i `updated_by` ostaju prazni |

`package`, `description`, `protocol_oog`, `date_oog`, `protocol_fm` i `date_fm` postoje i na banci i na godini. Uvozi se vrijednost godine; ako je na godini prazna, a na banci nije, ide u izvještaj da admin odredi kojoj godini pripada.

### `youth_bank_years` → `bank_years`

| Staro | Novo |
|---|---|
| `youth_bank_id`, `year` | `bank_id`, `year` |
| `package` | `funding_package` |
| `description` | `description` (najviše 5000 znakova); HTML oznake iz WordPressa se skidaju, ostaje tekst s pasusima |
| `protocol_oog`, `date_oog` | `oog_protocol`, `oog_protocol_date` |
| `protocol_fm`, `date_fm` | `fm_protocol`, `fm_protocol_date` |
| `mayor_name`, `mayor_phone`, `mayor_email` | isto (email najviše 254 znaka) |
| `rep_position` | `representative_name` (u staroj koloni stoji ime, uprkos nazivu) |

Prazan tekst postaje `NULL`. Protokoli su u starom bez granice, a u novom najviše 255 znakova.

### `youth_bank_years` → `bank_year_grants`

Od jednog starog reda nastaju do dva: narandžasti i plavi.

| Novo | Narandžasti | Plavi |
|---|---|---|
| `planned_count` | `grants_projects_count` | `grants_micro_basic_count` |
| `min_amount` | `min_grant_amount` | `min_grant_amount_micro` |
| `max_amount` | `max_grant_amount` | `max_grant_amount_micro` |

- Broj i iznosi nisu obavezni, kao u starom sistemu; prazno ostaje prazno.
- **Plavi, prazno ili 0:** ostaje prazno, a aplikacija računa 1000 odnosno 6000 KM, kao i stara (`blue_grant_amount_limits.const.ts`).
- **Narandžasti, prazno ili 0:** ostaje prazno, što znači da granice nema. Upit nad starom bazom (23.12.2026) nije našao nijedan prazan, nulti ni obrnut iznos u 155 godina za 60 banaka.
- **Plavi, najmanji veći od najvećeg:** ne zamjenjuje se sam, ide u izvještaj (plavi iznosi nisu provjereni u bazi).

### `youth_bank_years` → `bank_year_budgets`

Šest starih kolona postaje šest redova; prazan iznos ostaje prazan.

| Kategorija | OOG | FM |
|---|---|---|
| Program | `budget_program_oog` | `budget_program_fm` |
| Projekti | `budget_projects_oog` | `budget_projects_fm` |
| Biznisi | `budget_micro_oog_total` | `budget_micro_fm_total` |

Šest zbirova (`budget_program_total`, `budget_projects_total`, `budget_micro_total`, `budget_total_oog`, `budget_total_mozaik`, `budget_total_bank`) se ne prenosi, jer se računaju. Skripta ih poredi s izračunatim i razliku upisuje u izvještaj.

### Logotipi: `youth_bank_years`, `youth_banks` → `bank_year_logos`

Jedan red po banci, godini i vrsti (`bank`, `municipality`), sa slikom iz tabele `images` i njenim dimenzijama. Prenose se zajedno s ostalim fajlovima; skripta za banke ih sada preskače.

- **Logo banke:** `youth_bank_years.logo_ob`, a ako je prazan `youth_banks.logo_ob`.
- **Logo općine:** `youth_bank_years.logo_municipality` → `youth_banks.logo_oog` → `youth_bank_years.logo_oog`, prvi koji postoji. Taj redoslijed koristi stara javna stranica. Admin je mijenjao samo `youth_bank_years.logo_oog`, pa kad se razlikuju, admin bira ispravan.
- Zamjena s nivoa banke ide samo u najnoviju godinu, kao što radi i stara stranica.

### `ob_committee_assignments` → `bank_team` i `user_banks` (korak 4)

| Stara uloga (`permission_type`) | Novo |
|---|---|
| `ob_asistent`, `ob_koordinator`, `ob_voditelj`, `ob_savjetnik` | red u `bank_team` s tom ulogom; paket se dobija kroz ulogu |
| `ob_jury_member`, `ob_municipal` | red u `user_banks`, a paket određuje admin |
| `ob_menadzer`, `ob_committee_member` | ne prenosi se; uloge su ukinute, spisak ide u izvještaj |

- **Bez `permission_type`** (dodjele iz 2024): uloga se čita iz `position`, po istom pravilu kao u starom kodu (`permissionTypeForPosition`). Nepoznata pozicija ide u izvještaj.
- Samo osobe koje gledamo (dio 2). Tekst iz `position` se ne prenosi.
- Dodjela za godinu koju banka nema: napravi se prazna godina i upiše u izvještaj.
- Asistent, koordinator ili savjetnik u dvije banke iste godine: nova baza to odbija, pa admin bira banku.

### Probni uvoz osoba i timova (24.12.2026)

Služi samo za probu timova na lokalnoj i zajedničkoj testnoj bazi; konačni uvoz osoba (dio 2) ga ne koristi.

1. Na staroj bazi pokrenuti `server/import/people/export.sql` i rezultat sačuvati izvan projekta. Upit ne izvozi pravi email, telefon, datum rođenja, spol ni lozinku; email je `osoba-<stari ID>@example.com`.
2. Proba, bez upisa: `npm run import:people -- ~/mob-uvoz/ljudi.json`
3. Upis: u `.env` upisati `IMPORT_TEST_PASSWORD`, pa `npm run import:people -- ~/mob-uvoz/ljudi.json --upisi`

- Osoba se upisuje kao račun koji napravi system admin: aktivan i potvrđen, bez ličnih podataka i bez prihvaćenih uslova. Svi dobijaju istu testnu lozinku. Ime se dijeli po pravilu iz dijela 2.
- Osoba se prepoznaje po testnom emailu, pa ponovni uvoz ništa ne duplira i ne mijenja postojeće redove. Račun obrisan u novom sistemu i dodjela uklonjena iz tima se ponovnim uvozom vraćaju. Skripta odbija fajl u kojem email nije testni.
- Dodjela se odbija ako banka nije uvezena, ako je godina izvan dozvoljenog raspona, ako osoba iste godine ima više uloga, ili ako je kao asistent, koordinator ili savjetnik iste godine u više banaka (u zadnja dva slučaja se ne uvozi nijedna od tih dodjela).
- Radi na lokalnoj bazi, a na zajedničkoj testnoj samo uz `CONFIRM_DATABASE=mob-test` u komandi; nikad uz `NODE_ENV=production`.
- Uvoz ne upisuje `access_audit`.
- U konzolu idu samo brojevi; spisak s imenima je u `izvjestaj-ljudi.txt`, uz fajl izvoza.

### Šta može zapeti

| Problem | Rješenje |
|---|---|
| Dvije banke istog mjesta (i kad se razlikuju samo kvačice ili velika slova) | Izvještaj; admin potvrđuje spajanje ili ispravlja naziv. Bez potvrde se ne spajaju |
| Isti OB ID na dvije banke | Admin određuje kojoj pripada; druga ostaje bez njega |
| Ista godina banke dvaput | Uvozi se najstariji red, kao što čita stari admin; razlike idu u izvještaj |
| Godina izvan 2020–2100 | Izvještaj, ne uvozi se |
| Predugačak tekst | Ne skraćuje se sam; izvještaj |
| Red koji nije prava banka (npr. „BiH“) ili ima status u nazivu | Admin odlučuje prije uvoza |

### Ne prenosi se

Vaučeri, memorandum, `contact_person`, `note`, WordPress kolone, `landing_included`, galerija i slike zaglavlja, `grants_projects_planned`, `grants_micro_basic_planned`, statistika godine (projekti, volonteri, korisnici) i doprinosi zajednice. Novi ekran Banke ih nema. Ako ih zatreba javna stranica banke ili izvještaj, taj modul ovdje dodaje svoje mapiranje; do tada ostaju u šifriranoj kopiji stare baze.

### Provjera poslije uvoza banaka

- broj banaka, godina i dodjela: staro = uvezeno + spojeno + odbijeno + izostavljeno;
- zbir šest iznosa budžeta po banci i godini jednak je starom;
- svaka uvezena banka ima bar jednu godinu, ili je u izvještaju.

## 5. Prijedlog izvođenja (nije potvrđeno)

**Skripta**
- Čita kopiju stare baze i nikad ne piše u staru.
- Može se pokrenuti ponovo bez duplikata, po `legacy_id`.
- Red koji ne prolazi pravila nove šeme ide u izvještaj s razlogom; ne preskače se bez traga.
- Tokom uvoza se ne šalju emailovi ni obavijesti.

**Redoslijed:** osobe i profili → banke i godine → timovi i paketi → prijave i njihova obrada → finansije → ostali moduli → historija. Fajlovi se kopiraju zasebno.

**Provjera poslije uvoza**
- broj redova po tabeli: staro = uvezeno + spojeno + odbijeno + namjerno izostavljeno;
- zbir novčanih iznosa po banci i godini;
- nekoliko osoba iz svake uloge provjerava prijavu, pristup i svoje podatke;
- svaki fajl na koji baza pokazuje postoji.

**Prelazak**
1. Pregled podataka osoba koje gledamo (dio 2) na kopiji stare baze i brojanje problema iz dijela 2.
2. Najmanje jedna puna proba na kopiji, s mjerenjem trajanja.
3. Zaustavljanje unosa u stari sistem i sigurnosna kopija.
4. Završni uvoz i provjera.
5. Puštanje novog sistema; stari ostaje dostupan samo za čitanje dok se ne potvrdi da je sve preneseno.

Kopija stare baze sadrži lične podatke: ne ide u repo ni u chat. Ko i gdje pokreće završni uvoz odlučuje se kad se odabere server; agent završni uvoz radi samo na lokalnoj bazi.
