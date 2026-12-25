# Javne stranice banaka i logotipi

**Status: urađeno 25.12.2026** (koraci 1–6; recenzije u koraku 7 slijede). Što čeka drugi modul je u dijelu 9.

Obuhvata javnu listu banaka, javnu stranicu banke, logotipe (korak 5 iz `05-banke.md`) i uređivanje tih podataka na ekranu Banke.

Stari sistem je pregledan na `origin/development` `210f4a827` (24.12.2026). Putanje su relativne na stari repo. Od `82c0051f8` u ovom dijelu je dodana samo napomena iznad tabele u administraciji (`a43042f21`).

## 1. Šta radi staro

### Lista banaka: `/ob/youth-banks` (`client/src/pages/ob/YouthBanksGrid.tsx`)

- Naslov „Omladinske banke“ i rečenica ispod njega.
- Pretraga po nazivu; dva dugmeta: „Aktivna“ (zadano) i „Neaktivna“. Banke u pripremi se ne nude.
- Kartica: logo i naziv, po abecedi. Vodi na `/ob/youth-bank/:slug`.
- Učitava po 20 dok se skrola (`GET /api/ob-direct/banks/grid`, `server/services/obYouthBanks.service.ts`).

### Stranica banke: `/ob/youth-bank/:slug` i `/ob/:bankSlug` (`client/src/pages/ob/bank-detail-page/`)

Otvara se za banku bilo kojeg statusa.

| Dio | Šta prikazuje | Odakle | Novi sistem |
|---|---|---|---|
| Zaglavlje | logo, naziv, adresa | `youth_banks` i najnovija godina | **sada** |
| Zaglavlje | opis banke, ako postoji | `youth_banks.description` | ne; dupla kolona, vidi dio 12 |
| „Dijeli“ | Facebook, LinkedIn, X, kopiranje linka | `client/src/lib/social-sharing.ts` | **sada** |
| „Uredi banku“ | OB admin i Global admin; otvara ekran Banke | `BankDetailPage.tsx` | **sada**, uz `banke.uredi` |
| Godina | godine do tekuće; zadana je najnovija od njih | `youth_bank_years` | **sada** |
| Podaci općine | gradonačelnik ili načelnica (naziv po prefiksu) i predstavnik ili predstavnica: ime | `mayor_name`, `rep_position` | **sada** |
| Opis | opis za izabranu godinu | `youth_bank_years.description` | **sada** |
| Broj „Članovi odbora“ | broj dodjela u godini | `ob_committee_assignments` | **sada**, iz `bank_team` |
| Broj „Odobreni budžet“ | zbir svih 6 planiranih iznosa | `budget_total_bank` | **sada**, računa se iz `bank_year_budgets` |
| Brojevi „Narandžasti grantovi“ i „Plavi grantovi“ | broj prijava | prijave | čeka prijave |
| Broj „Realizacija budžeta“ | uplate ÷ ukupan plan | `ob_bank_payments` | čeka finansije |
| Tab „Članovi i članice izvršnog i programskog tima“ | kartica osobe | dodjele | **sada**; vidi dio 3 |
| Tab „Narandžasti i plavi grantovi“ | plan: broj grantova, budžet, udio OOG i FM; budžet za razvoj vještina; ukupno planirano | `youth_bank_years` | **sada** |
| Isti tab | ostale brojke | prijave, isplate | čeka; dio 9 |
| Tab „Donacije iz zajednice“ | donacije kampanja | crowdfunding | čeka finansije |
| Tab „SDG ciljevi“ | broj prijava po cilju | `selected_sdgs` prijava | čeka prijave |

Stranica banke ne prikazuje pozive, pa ih ni nova ne prikazuje.

### Gdje se prikazuje logo

| Mjesto | Koji logo | Novi sistem |
|---|---|---|
| Lista banaka, zaglavlje stranice banke, slika uz podijeljen link | logo općine, pa logo banke, pa zadani OB logo | **sada** |
| Kartica banke na stranici poziva (`server/services/calls.service.ts`) | isto | **sada**, u `BankCard` |
| Forma godine u administraciji | oba | **sada** |
| Poster projekta (`server/services/posterData.service.ts`) | logo banke i logo općine, iz godine poziva | čeka prijave |

Logo na javnim stranicama je iz **najnovije** godine banke, i kad je ona u budućnosti; ne iz izabrane.

### Uređivanje (`client/src/components/ob/admin/youth-banks/`)

- **Slug:** polje „Adresa javne stranice (slug)“ u formi banke. Obavezan je, prati naziv dok ga osoba ne promijeni, a kod postojeće banke se ne mijenja sam. Oblik je `^[a-z0-9]+(-[a-z0-9]+)*$`, najviše 255 znakova, jedinstven (`shared/schema/ob-banks.schema.ts`). „đ“ postaje „dj“ (`shared/utils/obBankName.ts`).
- **Logotipi:** „Logo OB“ i „Logo OOG“ u podacima godine. Nijedan nije obavezan; najviše 5 MB, server ga smanjuje na 800 px. Upisuju se tek na „Sačuvaj“. Nova godina ih prepisuje iz prethodne. Logo se može zamijeniti, a ne i ukloniti.
- **Link na javnu stranicu** u svakom redu liste.

## 2. Koje se stare kolone stvarno koriste

| Kolona | Unosi se u današnjoj formi | Prikazuje se | Odluka |
|---|---|---|---|
| `youth_banks.slug` | da | da | prenosi se |
| `youth_bank_years.logo_ob`, `logo_oog` | da | da | prenosi se |
| `youth_bank_years.logo_municipality` | ne | da, ima prednost pred `logo_oog` | ne pravi se posebno; uvoz ga čita |
| `youth_banks.logo_ob` | ne | da, na stranici banke kad ga najnovija godina nema, i na posteru | ne; uvoz ga čita |
| `youth_banks.logo_oog` | ne | da, ima prednost pred `logo_oog` godine | ne; uvoz ga čita |
| `youth_bank_years.description` | da | da | već postoji |
| `youth_banks.description` | ne | da, u zaglavlju i uz podijeljen link | ne; dupla kolona, stranica prikazuje opis izabrane godine (dio 12) |
| `landing_included` | ne | bira banke u kvizu na početnoj | odlučuje modul Kviz |
| `featured_image_url`, `gallery_images`, `logo_media_id` | ne | ne; samo ih vraća API | ne |
| `header_image`, `memo_url`, `memorandum_url`, `contact_person` | ne; nova godina ih prepisuje | ne | ne |
| `volunteers_total`, `volunteer_hours`, `beneficiaries_total`, `beneficiaries_women` | ne | da, ako su veći od 0 | ne; čeka prijave i aktivnosti |

„Ne unosi se“ znači: nema ga u današnjoj formi. Stare rute `POST` i `PUT /api/ob-direct/banks…` u `server/ob-routes-fixed.ts` te kolone još primaju, ali ih klijent više ne poziva.

## 3. Lični podaci

**Član ili članica tima.** Stara stranica bez prijave prikazuje: ime i prezime, sliku profila, ulogu i link na javni profil (`/profile/…`). **Email i telefon ne prikazuje, i API tima ih ne vraća.** API uz to vraća interni ID osobe, broj vještina i datum dodjele, koji se ne prikazuju. U spisku su sve uloge, i komisija i predstavnici OOG.

**Šta stari javni API otkriva, a stranica ne prikazuje** (rute nemaju provjeru prijave):

- `GET /banks/by-slug/:slug` vraća cijele redove: telefon i email načelnika ili načelnice, kontakt osobu i protokole, za sve godine.
- `GET /banks/:id/donors/:year/crowdfunding` vraća ime, email, iznos i poruku donatora koji nisu anonimni. Stranica ih ne pokazuje, jer server prepoznaje samo vrstu `crowdfunding`, a ona šalje `pojedinac`.

**Novi sistem:** javno idu samo ime, prezime i uloga člana ili članice tima, ime načelnika ili načelnice i ime predstavnika ili predstavnice. Slike i javnog profila u novom sistemu još nema, pa kartica ima inicijale i nije link. Bez emaila, telefona, protokola i ID-a osobe. Obrisani računi se ne prikazuju (`findTeam`).

## 4. Akcije

Novih nema; katalog se ne mijenja.

| Radnja | Akcija |
|---|---|
| Slug pri pravljenju i izmjeni banke | `banke.kreiraj`, `banke.uredi` |
| Logotipi u novoj i postojećoj godini | `banke.dodaj-godinu`, `banke.uredi-godinu` |
| Slanje slike (`POST /api/images`) | dodaju se `banke.dodaj-godinu` i `banke.uredi-godinu` |
| Dugme „Uredi banku“ na javnoj stranici | vidi ga ko ima `banke.uredi` |
| Lista i stranica banke | javno |

## 5. Baza

| Tabela | Izmjena | Pravila |
|---|---|---|
| `banks` | `slug varchar(255)` | obavezan; `banks_slug_unique`; CHECK na oblik |
| `bank_year_logos` (nova) | `bank_id`, `year`, `kind` (`bank`, `municipality`), `image_id`, `image_width`, `image_height`, audit | PK (banka, godina, vrsta); → `bank_years`, CASCADE; → `images`, RESTRICT; dimenzije > 0 |

- Logo je red, a ne kolona, kao grantovi i budžet godine. Šest kolona u `bank_years` bi tražilo i CHECK da su po tri uvijek zajedno.
- Dimenzije trebaju oznakama za društvene mreže (`renderPageHead`), kao kod slike poziva.
- Uklonjen logo briše red, kao banka skinuta s poziva; ko je i kada mijenjao godinu ostaje na `bank_years`.
- Logotipi dijele verziju godine (`bank_years.version`), pa istovremena izmjena dobija 409.

### Slug za postojeće banke

Drizzle bi napravio `ADD COLUMN "slug" … NOT NULL`, što pada čim tabela ima redove. U još neprimijenjenoj migraciji se taj red zamjenjuje sa tri koraka: kolona bez `NOT NULL`, popunjavanje, pa `SET NOT NULL`. Indeks i CHECK idu poslije toga.

- Pravilo je isto kao za novu banku: „Omladinska banka Bosanski Šamac“ → `omladinska-banka-bosanski-samac`.
- Ako dva mjesta daju isti slug (npr. „Brod“ i „Brod.“), banka s većim ID-em dobija ID na kraju.
- `version` i `updated_at` se ne mijenjaju.
- Popunjavanje je probano kao čitanje na lokalnom Postgresu 16, na 10 primjera (kvačice, „đ“, velika slova, isti slug, mjesto bez ijednog slova). Cijela migracija se još mora probati na lokalnoj bazi.
- Od migracije do povlačenja koda, stara verzija aplikacije ne može napraviti banku, jer ne šalje slug.

**Nova banka** dobija slug iz forme: prati mjesto dok ga osoba sama ne promijeni. Uvoz (`server/import/banks/`) ga pravi istom funkcijom.

## 6. API

| Metoda i putanja | Pristup | Odgovor |
|---|---|---|
| `GET /api/public-banks?q=&status=&page=` | javno | lista: `slug`, `place`, `logo`; `status` je `active` (zadano) ili `inactive` |
| `GET /api/public-banks/:slug` | javno | `slug`, `place`, `municipalityType`, `address`, `logo`, `years`; 404 `BANK_NOT_FOUND` |
| `GET /api/public-banks/:slug/years/:year` | javno | `mayorName`, `representativeName`, `description`, `plannedGrants`, `budget`, `team`; 404 `BANK_YEAR_NOT_FOUND` |
| `POST`, `PUT /api/banks…` | kao sada | uz `slug`; 409 `BANK_SLUG_TAKEN` |
| `GET /api/banks` | kao sada | uz `slug`, za link na javnu stranicu |
| `/api/banks/:id/years…` | kao sada | uz `logoBank` i `logoMunicipality` |
| `GET /api/public-calls/:slug` | javno | banka dobija `logo` |

Javne su samo godine do tekuće. Banka koja ima samo buduće godine prikazuje poruku da podataka još nema; stari sistem je prikazivao buduće. Pravilo je u SQL-u, pa se plan sljedeće godine ne može dobiti ni direktnim pozivom.

## 7. Adrese i zaglavlje

| Staro | Novo |
|---|---|
| `/ob/youth-banks` | `/omladinske-banke` |
| `/ob/youth-bank/:slug`, `/ob/:bankSlug` | `/omladinske-banke/:slug` |

SEO: naslov je naziv banke. Opis je opis najnovije javne godine, skraćen; ako ga nema, „… — Omladinska banka na MOB platformi“, kao u starom. Slika je logo, a bez njega znak platforme. Banka koja ne postoji ne ide u pretraživač.

## 8. Razlike prema starom

| Staro | Novo | Razlog |
|---|---|---|
| Adrese na engleskom | na bosanskom | odluka o adresama |
| Pretraga razlikuje kvačice | ne razlikuje | pravilo za liste |
| Lista propušta banke sa starim zapisom statusa `active` | jedan zapis statusa | status je konstanta |
| Učitavanje skrolom | stranice kao na ostalim listama | podnožje ostaje dostupno, radi i tastaturom |
| Buduće godine su u javnom odgovoru, a banka koja ima samo njih ih i prikazuje | nisu, nikad; iz njih dolazi samo logo | nacrt plana nije za javnost |
| Javni API vraća telefon, email i protokole | ne vraća | lični podaci |
| Tim ima i komisiju i predstavnike OOG | samo 4 uloge | odluka 23.12.2026 |
| Slika osobe i link na profil | inicijali, bez linka | toga u novom sistemu još nema |
| Logo se ne može ukloniti | dugme „Ukloni“ | isto kao slika poziva |
| Logo do 5 MB, i GIF | do 10 MB; JPG, PNG i WebP | zajednički modul slika |
| Logo općine ima tri kolone, pa se izmjena možda ne vidi | jedan logo općine po godini | `05-banke.md`, dio 2 |
| Tabovi | dvije cjeline jedna ispod druge: tim, pa grantovi | ostala su samo dva dijela |
| Banka bez loga ima znak OB | prvo slovo mjesta | isto kao na stranici poziva; banke se na listi razlikuju |
| Tabovi Donacije i SDG bez podataka | dolaze sa svojim modulom | nemaju šta prikazati |

## 9. Čeka drugi modul

| Podatak | Izvor u starom (`GET /banks/:id/analytics`) | Čeka |
|---|---|---|
| Broj narandžastih i plavih prijava | `orange_grant_applications`, `blue_grant_applications`, po banci i godini poziva | prijave |
| Odobreno i Odobreno/Planirano, za svaku vrstu; „Odobreno (potpisan ugovor)“ | iste tabele, statusi od potpisanog ugovora | prijave |
| Aplikanti i Članovi tima | prijave koje nisu nacrt; `team_members`, a za plave `team_members` u prijavi | prijave |
| Donatori i Potvrđeni donatori | `donation_confirmations` | finansije |
| SDG ciljevi: prva tri, po cilju i vrsti granta, broj prijava s ciljem | `selected_sdgs` obje prijave | prijave |
| „Pregledaj sve aplikacije“ (dva dugmeta) | stranice pregleda prijava | prijave |
| Stvarna potrošnja i Realizacija budžeta po vrsti granta | `payment_requests` u statusu plaćeno | finansije |
| Realizacija budžeta banke, „Ukupno dodijeljeno“, uplate, prenos i zaključivanje godine | `ob_bank_payments` | finansije |
| Donacije iz zajednice | `crowdfunding_donations` | finansije |
| Volonteri, sati, korisnici i korisnice | kolone godine bez današnje forme | prijave i aktivnosti |
| Slika i link na profil člana ili članice tima | `individual_profiles`, `/profile/…` | javni profil |
| Logotipi na posteru | `posterData.service.ts` | prijave |

## 10. Mapiranje za uvoz

Upisano u `uvoz-podataka.md`, dio 4.

| Staro | Novo | Pretvaranje |
|---|---|---|
| `youth_banks.slug` | `banks.slug` | isti, ako odgovara obrascu; inače se pravi iz naziva i ide u izvještaj |
| `youth_bank_years.logo_ob`, a za najnoviju godinu i `youth_banks.logo_ob` | `bank_year_logos`, `bank` | fajl u novo skladište |
| `logo_municipality` → `youth_banks.logo_oog` (samo najnovija godina) → `logo_oog` | `bank_year_logos`, `municipality` | prvi koji postoji; ako se razlikuju, izvještaj |

Prenos fajlova loga ide s ostalim fajlovima. Sada se u skripti mijenja samo slug, jer bez njega uvoz banke više ne radi.

## 11. Koraci

| # | Šta | Gotovo kad |
|---|---|---|
| 1 | zajednička osnova: šema, migracija, adrese, ključevi grešaka | migracija prođe na lokalnoj bazi koja ima banke |
| 2 | slug: shema, forma, server, uvoz, link u listi | zauzet slug javlja grešku uz polje; promjena mjesta ne mijenja slug |
| 3 | logotipi: polja u podacima godine, slanje slike, nova godina | logo se vidi poslije čuvanja; nova godina ga prepiše |
| 4 | javni API i testovi | odgovor nema email, telefon ni buduću godinu |
| 5 | lista i stranica banke, logo na stranici poziva | desktop i 390 px |
| 6 | SEO zaglavlje | tačan naslov, opis i slika za listu, banku i nepostojeću adresu |
| 7 | recenzenti, tehnička dokumentacija, mapa prenosa, mapiranje za uvoz | nema otvorenih nalaza |

## 12. Opis banke: riješeno

`youth_banks.description` se ne prenosi, jer je dupla kolona. Prema pregledu starog koda koji je uradio koordinator (25.12.2026), raniji obrazac u starom sistemu (obrisan u `6a23fe807`) imao je jedno polje, „Opis banke (promjenjiv po godini)“, i isti tekst slao i u godinu i u `youth_banks.description`. Današnji stari obrazac i novi sistem imaju „Opis banke za ovu godinu“ (`bank_years.description`), i njega javna stranica prikazuje za izabranu godinu.
