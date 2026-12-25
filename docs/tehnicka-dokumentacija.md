# Tehnička dokumentacija

Kako aplikacija radi, za developere koji je održavaju i nadograđuju. Opisuje samo ono što je u kodu; razlozi odluka i ono što tek dolazi su u `docs/plan/`. Dokument se dopunjava uz svaki završen dio.

Stanje 23.12.2026: gotova je faza 1, tj. račun (registracija, prijava, nova lozinka), prava pristupa, okvir aplikacije i ekrani Korisnici, Paketi i Osobe i ekrani.

## 1. Pregled

| Folder | Šta je u njemu |
|---|---|
| `client/` | React 18, Vite, Tailwind |
| `server/` | Express 5, Drizzle ORM |
| `shared/` | konstante, zod sheme, Drizzle šema, ugovori između klijenta i servera |
| `migrations/` | SQL migracije koje pravi Drizzle |

Klijent i server rade na istoj adresi. U razvoju Express pokreće Vite, a u produkciji služi gotov build iz `dist/public`.

Pokretanje i komande: `README.md`.

### Testovi i CI

`npm test` pokreće testove iz `tests/` Node-ovim pokretačem testova (kroz `tsx`, bez dodatne biblioteke). Pokrivaju čista pravila: tim banke, katalog pristupa, granice plavog granta, kviz (bodovanje, pravila unosa, provjera odgovora) i povratak na stranicu poslije prijave.

CI (`.github/workflows/ci.yml`) na svakom pull requestu i na `main` radi: `check`, `test`, `build`, pa nad praznom Postgres 16 bazom `drizzle-kit check`, redoslijed migracija (`scripts/check-migration-order.mjs`: rastući red, a nova migracija mora biti novija od svih na `main`), sve migracije, seed i provjeru da `db:generate` ne pravi novu migraciju (šema u kodu i migracije se slažu). Redoslijed se provjerava zato što Drizzle primjenjuje samo migracije novije od zadnje primijenjene: migracija starijeg datuma, spojena s druge grane, na bazi koja je otišla dalje bi se tiho preskočila.

### Slojevi servera

`routes` → `controller` → `service` → `repository`. Controller parsira ulaz i šalje odgovor, servis drži pravila i transakcije, repozitorij samo upite. Servisi i repozitoriji ne znaju za Express.

| Folder u `server/` | Uloga |
|---|---|
| `modules/auth/` | registracija, potvrda emaila, prijava, sesije, nova lozinka |
| `modules/access/` | prava pristupa: odluka, pravila za izmjene, spisak prava, dnevnik izmjena |
| `modules/users/`, `packages/`, `user-access/` | admin ekrani |
| `modules/public-pages/` | sadržaj javnih stranica |
| `modules/quizzes/` | kvizovi, javno popunjavanje, rezultati, Excel i PDF |
| `pdf/` | PDF jedne popunjene predaje; ne zna za kviz |
| `http/` | aplikacija, rute, CSRF, kolačić, parsiranje ulaza, handler grešaka |
| `rate-limit/` | ograničenje pokušaja |
| `security/` | lozinke i heš s tajnom |
| `notifications/` | emailovi |
| `brevo/` | poziv Brevo API-ja i kontakti |
| `audit-log/` | dnevnik aktivnosti i sigurnosni događaji |
| `jobs/` | čišćenje zapisa |
| `seed/` | početni podaci |
| `import/` | uvoz iz starog sistema: banke, te probni uvoz osoba i timova; na zajedničkoj testnoj bazi samo uz `CONFIRM_DATABASE` (`docs/plan/uvoz-podataka.md`, dio 4) |
| `config/`, `db/`, `errors/`, `lib/` | podešavanja, baza, greške, poslovi u pozadini |

## 2. Podešavanja (`.env`)

Provjerava ih `server/config/env.ts` pri startu. Server ne starta ako neka obavezna fali, a u grešci ispisuje samo imena, nikad vrijednosti.

| Varijabla | Obavezna | Čemu služi |
|---|---|---|
| `NODE_ENV` | da | `development` ili `production` |
| `HOST`, `PORT` | da | gdje server sluša |
| `DATABASE_URL` | da | Postgres baza; u razvoju zajednička testna baza na Neonu |
| `APP_ORIGIN` | da | adresa aplikacije u browseru; zahtjev koji mijenja podatke mora doći s nje |
| `ALLOW_SEARCH_INDEXING` | ne | `true` samo na pravoj adresi: pretraživači smiju upisati javne stranice. Prazno = nijednu |
| `APP_GTM_ID` | ne | ID Google Tag Managera (`GTM-…`). Prazno = ne učitava se nijedan alat za analitiku i marketing |
| `TRUSTED_PROXY_HOPS` | da | broj proxyja ispred servera (lokalno 0). Pogrešan broj znači pogrešan IP u ograničenju pokušaja |
| `HMAC_SECRET` | da | najmanje 32 znaka; tajna za kodove i ključeve brojača. Promjena poništava sve poslane kodove. Ko dijeli bazu mora imati istu vrijednost |
| `BREVO_API_KEY` | u produkciji | slanje emailova. Bez njega se u razvoju kod ispiše u konzoli servera |
| `APP_SENDER_EMAIL`, `APP_SENDER_NAME` | uz Brevo ključ | pošiljalac; ime se piše i u zaglavlju, podnožju i tekstu emailova. Bez njega se koristi `APP_NAME` |
| `AWS_ENDPOINT_URL_S3`, `AWS_REGION`, `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY` | da | pristup skladištu fajlova (Neon Object Storage, S3 način pristupa) |
| `FILE_STORAGE_BUCKET` | da | naziv bucketa; bucket je privatan, a fajlove šalje samo server |
| `BREVO_CONTACT_LIST_ID` | ne | lista za nove kontakte; prazno znači da se kontakti ne šalju |
| `SYSTEM_ADMIN_EMAIL`, `SYSTEM_ADMIN_PASSWORD` | samo za seed | račun system admina |
| `IMPORT_TEST_PASSWORD` | samo za `import:people --upisi` | zajednička lozinka uvezenih testnih računa |

**Prije puštanja u rad:** `BREVO_CONTACT_LIST_ID` treba upisati prije prvih pravih registracija. Ko potvrdi email dok je lista prazna, ne upisuje se naknadno. Na testnom okruženju lista ostaje prazna.

**Zajedničke vrijednosti:** `DATABASE_URL`, `HMAC_SECRET`, `AWS_*` i `FILE_STORAGE_BUCKET` testnog okruženja nikad se ne koriste u produkciji; ona ima svoju bazu, bucket, ključ i tajnu. Kad neko napusti tim, testne vrijednosti se mijenjaju.

## 3. Baza

Šema je u `shared/schema/`, a `npm run db:generate` iz nje pravi migraciju. Primijenjena migracija se ne mijenja; ispravka je nova migracija.

Svi developeri koriste istu testnu bazu i isti bucket na Neonu. Pri startu server samo dodaje akcije, pakete i šablone koji nedostaju. Isključivanje akcija kojih više nema u kodu i osvježavanje početnih tekstova šablona ide uz `npm run db:migrate` (`server/seed/syncCatalog.ts`), pa server s ovim kodom ne može svima vratiti staro stanje. Kod stariji od ove izmjene (24.12.2026) to pri startu i dalje radi, pa se on na zajedničkoj bazi ne pokreće.

`db:migrate`, `db:seed` i svaka druga `drizzle-kit` komanda koja dira bazu odbijaju bazu koja nije lokalna, osim kad u komandi piše njen naziv: `CONFIRM_DATABASE=mob-test npm run db:migrate` (`server/config/database-target.ts`). Ta varijabla se ne upisuje u `.env`; ako je tamo, komande odbijaju rad.

Baza se mora napraviti s ICU jezikom `bs` (komanda u `README.md`). Bez toga pretraga i sortiranje ne rade za č, ć, š, ž, đ.

| Tabela | Šta čuva |
|---|---|
| `users` | račun: email, ime, prezime, heš lozinke, status, datumi potvrde, prihvatanja uslova i zadnje prijave (uslovi i privatnost su oba upisana ili oba prazna; prazni su kod računa koji je napravio system admin); `is_system_admin` ima samo jedna osoba, čiji račun mora biti aktivan i potvrđen (to čuva baza); `notif_in_app` i `notif_email`: koje obavijesti osoba prima |
| `user_profiles` | telefon, grad, datum rođenja, spol, pripadnost grupama; jedan red po osobi. System admin iz seeda ga nema |
| `auth_codes` | kod za potvrdu emaila ili novu lozinku, samo kao heš; jedan po osobi i namjeni |
| `user_sessions` | sesije; samo heš tokena |
| `blocked_email_domains` | domeni s kojih se ne može registrovati; `reason` je prazan kod početne liste |
| `ip_blocks` | blokirane adrese i opsezi (CIDR): razlog, izvor (ručna ili automatska), rok, broj odbijenih zahtjeva. Istekla blokada ne važi, a red dobija `deleted_at` tek kad se ista adresa ponovo blokira |
| `ip_exceptions` | adrese i opsezi koji uvijek prolaze |
| `allowed_countries` | zemlje iz kojih je pristup dozvoljen |
| `security_events` | neuspjele prijave i registracije, odbijeni zahtjevi, automatske blokade i izmjene na ekranima Sigurnosti (`SECURITY_EVENT_TYPE`); `reviewed_at` i `reviewed_by` ima pregledano upozorenje |
| `activity_log` | registracija, prijava, odjava |
| `rate_limit_hits` | brojači pokušaja |
| `access_actions` | ključevi akcija iz kataloga; akcija koje više nema je neaktivna i ne daje pristup |
| `packages` | paketi; `system_key` imaju „Korisnička zona“ i 4 paketa uloga |
| `package_actions` | akcije paketa |
| `user_packages` | paketi osobe |
| `user_actions` | pojedinačne akcije osobe |
| `page_contents` | sačuvan sadržaj javne stranice (JSON), jedan red po stranici; `version` raste sa svakim čuvanjem |
| `images` | učitane slike javnih stranica; fajl je u skladištu pod istim id-jem |
| `banks` | omladinske banke: mjesto, adresa javne stranice (`slug`, jedinstvena), vrsta (grad, opština, općina), OB ID, status, godina osnivanja, adresa; mjesto je jedinstveno bez razlike u kvačicama i velikim slovima, a OB ID nije obavezan. `legacy_id` je ID banke iz starog sistema i postoji samo kod uvezenih |
| `bank_years` | podaci banke za jednu godinu (paket, opis, protokoli, načelnik ili načelnica, predstavnik ili predstavnica općine); jedan red po banci i godini. Banka s godinama se ne može obrisati |
| `bank_year_grants` | plan grantova za godinu, jedan red po vrsti (narandžasti, plavi): broj, najmanji i najveći iznos; sve može biti prazno |
| `bank_year_budgets` | plan budžeta za godinu, jedan red po izvoru (OOG, FM) i namjeni (program, projekti, biznisi); neunesen iznos je prazan, a zbirovi se računaju |
| `bank_year_logos` | logotipi banke za godinu, najviše jedan red po vrsti (`bank`, `municipality`), sa slikom i njenim dimenzijama; uklonjen logo briše red |
| `bank_team` | tim banke za jednu godinu: osoba, banka, godina i uloga. Asistent, koordinator i savjetnik mogu biti samo u jednoj banci po godini (čuva i baza). Red se briše, a trag ostaje u `access_audit` (`bank_team_added`, `bank_team_removed`) |
| `user_banks` | banke koje je osobi za jednu godinu dodijelio system admin, bez uloge. Red se briše, a trag ostaje u `access_audit` (`user_banks_changed`) |
| `calls` | pozivi: naslov, adresa stranice (`slug`, jedinstven među neobrisanim), opis, vrsta granta, godina, ručno izabran status i oznaka da ga određuju datumi, datumi prijava i crowdfundinga (s vremenom), datumi aktivnosti, rok za izvještaj, granice tima i godina, link za podršku, slika i verzija. Plavi poziv nema tim, gornju granicu godina ni crowdfunding (prazno). Budžet se ne čuva. Briše se kroz `deleted_at` |
| `call_banks` | banke poziva, jedan red po pozivu i banci; izmjena poziva upisuje samo razliku |
| `call_pages` | dio stranice poziva koji se uređuje na stranici (JSON): tekst dugmeta, tri brojke, blokovi, „Trebaš pomoć?“, traka na dnu i SEO podaci; jedan red po pozivu, nastaje pri prvom čuvanju |
| `article_categories` | kategorije članaka: naziv (jedinstven bez razlike u kvačicama i velikim slovima), `slug`, opis, ikona, status, redoslijed i verzija. Briše se kroz `deleted_at` |
| `articles` | članci: naslov, adresa stranice (`slug`, jedinstven među neobrisanim), kratki opis, status, naslovna fotografija i verzija. Briše se kroz `deleted_at` |
| `article_category_links` | kategorije članka, jedan red po paru. Red obrisane kategorije ostaje, a upiti ga preskaču |
| `article_pages` | tekst članka (blokovi i SEO podaci, JSON) s vlastitom verzijom; jedan red po članku, nastaje pri prvom čuvanju |
| `quizzes` | kviz: naslov, tip (`recruitment`, `orange`, `blue`), adresa (`slug`, jedinstvena među neobrisanim; prazna samo dok kviz nije objavljen), da li ga smije popuniti posjetilac, status i verzija. Briše se kroz `deleted_at` |
| `quiz_steps`, `quiz_questions`, `quiz_answers` | sekcije, pitanja i ponuđeni odgovori s redoslijedom, bodovima i oznakama Bodovanje, Firewall i Big Five |
| `quiz_results` | rezultati: naziv, raspon zbira, opis i tip (`yes`, `maybe`, `no` ili prazno) |
| `quiz_banks` | banke koje kviz za izbor asistenata nudi |
| `quiz_submissions` | jedan red po popunjavanju: osoba s računom ili email posjetioca (tačno jedno), redni broj pokušaja, banka, zbir i rezultat |
| `quiz_submission_answers` | odgovori jednog popunjavanja, s tekstom pitanja, tekstom odgovora i bodovima iz tog trenutka |
| `notification_templates` | šabloni obavijesti, jedan po akciji |
| `notification_template_texts` | naslov i tekst (HTML) šablona po jeziku; prazan `updated_by` znači da ga niko nije mijenjao, pa ga `db:migrate` drži jednakim početnom tekstu iz koda; `version` raste sa svakom izmjenom |
| `notification_emails` | dnevnik slanja: jedan red po emailu, s cijelim tekstom, ishodom (`sending`, `sent`, `failed`) i greškom; kod je uvijek maskiran |
| `support_tickets` | poruke iz obrasca „Kontaktiraj nas“: pošiljalac (osoba ili samo email), kategorija, naslov, tekst; uz to rad na poruci: status, prioritet, dodijeljena osoba, interne napomene i verzija napomena |
| `support_ticket_attachments` | slike uz poruku, najviše 3; fajl je u skladištu pod ključem `support-<id>` |
| `support_ticket_events` | historija rada na poruci: promjena statusa, prioriteta, dodjele i napomena (bez teksta napomena), ko i kada; samo upis |
| `access_audit` | izmjene paketa i pristupa, suspenzija i aktivacija, sa stanjem prije i poslije, te kreiranje, izmjena i brisanje računa i poslani link za lozinku; čuva se trajno. Oblik `details` za vrste koje historija čita je u `server/modules/access/accessAuditDetails.ts` i važi i za upis |

### Ko je i kada mijenjao

- Tabele koje ljudi uređuju imaju `created_at`, `created_by`, `updated_at`, `updated_by` (`shared/schema/audit.ts`). `updated_at` postavlja baza, a `updated_by` mora postaviti servis.
- Prazan `created_by` ili `updated_by` znači da radnju nije napravila prijavljena osoba (registracija, seed ili uvoz iz starog sistema).
- Prijava upisuje `last_login_at`, ali ne mijenja `updated_at`.
- Brisanje je `deleted_at` i `deleted_by`; red ostaje. Email, domen i naziv paketa su jedinstveni samo među neobrisanim redovima.
- Dodjele (`package_actions`, `user_packages`, `user_actions`) se brišu stvarno; trag ostaje u `access_audit`, u istoj transakciji.

### Rokovi konekcija

Postavljeni su u `server/db/client.ts`: 5 s za dobijanje konekcije, 3 s za čekanje na zaključan red, 15 s za jedan upit i za neaktivnu transakciju. Bez njih bi jedan zaključan red mogao zaustaviti cijeli server.

## 4. API

Rute su konstante u `shared/constants/apiRoutes.const.ts`.

| Ruta | Pristup | Uspjeh |
|---|---|---|
| `POST /api/auth/register` | javna | 201 `{ email }` |
| `POST /api/auth/verify-email` | javna | 200 prijavljena osoba + kolačić sesije |
| `POST /api/auth/verify-email/resend` | javna | 204 |
| `POST /api/auth/login` | javna | 200 prijavljena osoba + kolačić sesije |
| `POST /api/auth/logout` | javna | 204, i kad sesije nema |
| `GET /api/auth/me` | prijavljena osoba, i prije dopune podataka | 200 prijavljena osoba |
| `POST /api/auth/profile` | prijavljena osoba bez ličnih podataka | 200 prijavljena osoba; 409 ako su podaci već dopunjeni |
| `POST /api/auth/password/forgot` | javna | 204 |
| `POST /api/auth/password/reset` | javna | 204 |
| `POST /api/auth/password/reset-link` | javna | 204; nova lozinka preko linka koji je poslao system admin |
| `POST /api/auth/password/reset-link/check` | javna | 204 dok link važi; ne troši ga. Stranica ga zove pri otvaranju, pa istekao link odmah javlja grešku |
| `GET /api/account/profile` | prijavljena osoba | 200 ime, prezime, email i lični podaci (`personal`, `null` za račun bez njih) |
| `PUT /api/account/profile` | prijavljena osoba | 204 |
| `GET /api/account/notification-preferences` | prijavljena osoba | 200 `{ notifInApp, notifEmail }` |
| `PUT /api/account/notification-preferences` | prijavljena osoba | 204 |
| `POST /api/account/password/change` | prijavljena osoba | 204; 400 `ACCOUNT_PASSWORD_INCORRECT` |
| `POST /api/account/deactivate` | prijavljena osoba | 204 i brisanje kolačića; 403 `ACCOUNT_SYSTEM_ADMIN_LOCKED` |

| `GET /api/moj-pristup` | prijavljena osoba | 200 osoba, akcije i ekrani |
| `GET /api/package-options` | pregled bilo kojeg od tri admin ekrana | 200 paketi za izbor |
| `GET /api/users` | `korisnici.pregled` | 200 lista |
| `GET /api/users/:id` | `korisnici.pregled` | 200 detalji |
| `POST /api/users/:id/suspend`, `/activate` | `korisnici.suspenduj` | 204 |
| `POST /api/users` | `korisnici.kreiraj` | 201 `{ id }` |
| `PUT /api/users/:id` | `korisnici.uredi` | 204 |
| `POST /api/users/:id/password-reset` | `korisnici.reset-lozinke` | 204; 409 ako email nije otišao |
| `DELETE /api/users/:id` | `korisnici.obrisi` | 204 |
| `GET /api/users/:id/access-history` | `korisnici.pregled` | 200 lista |
| `GET /api/packages` | `paketi.pregled` | 200 lista |
| `GET /api/packages/:id` | `paketi.pregled` | 200 detalji |
| `POST /api/packages` | `paketi.uredi` | 201 `{ id }` |
| `PUT /api/packages/:id` | `paketi.uredi` | 204 |
| `DELETE /api/packages/:id` | `paketi.uredi` | 204 |
| `GET /api/public-pages` | `javne-stranice.uredi` | 200 spisak javnih stranica, s vremenom i osobom zadnje izmjene |
| `GET /api/legal-pages` | `pravne-stranice.uredi` | 200 isto, za pravne stranice |
| `GET /api/public-pages/:key/content` | javno | 200 sadržaj bez sakrivenih blokova; `content` je `null` dok stranica nije sačuvana |
| `GET /api/public-pages/:key/draft` | akcija ekrana kojem stranica pripada | 200 cijeli sadržaj i verzija; 409 `PUBLIC_PAGE_CONTENT_UNREADABLE` |
| `PUT /api/public-pages/:key/content` | akcija ekrana kojem stranica pripada | 204; 409 `PUBLIC_PAGE_VERSION_CONFLICT` |
| `POST /api/images` | uređivanje bar jedne vrste stranica, `pozivi.uredi`, `clanci.uredi`, `banke.dodaj-godinu` ili `banke.uredi-godinu` | tijelo je sam fajl; 201 `{ id, width, height }`; 413 `IMAGE_TOO_LARGE`, 400 `IMAGE_NOT_SUPPORTED` |
| `GET /api/images/:id` | javno | 200 WebP slika |
| `POST /api/support-tickets` | javno | forma s fajlovima; 204 |
| `GET /api/support-tickets` | `podrska.pregled` | 200 lista |
| `GET /api/support-ticket-stats` | `podrska.pregled` | 200 `{ open, openAssignedToMe, openUnassigned, resolved }` |
| `GET /api/support-ticket-assignees` | `podrska.pregled` | 200 osobe kojima se tiket može dodijeliti |
| `GET /api/support-tickets/:id` | `podrska.pregled` | 200 tiket sa slikama, napomenama i historijom; 404 `SUPPORT_TICKET_NOT_FOUND` |
| `GET /api/support-tickets/:id/attachments/:attachmentId` | `podrska.pregled` | 200 WebP slika, bez keširanja; 404 `SUPPORT_ATTACHMENT_NOT_FOUND` |
| `PUT /api/support-tickets/:id/status` | `podrska.promijeni-status` | `{ status }`; 204 |
| `PUT /api/support-tickets/:id/priority` | `podrska.promijeni-prioritet` | `{ priority }`; 204 |
| `PUT /api/support-tickets/:id/assignee` | `podrska.dodijeli` | `{ assigneeId }`, `null` uklanja dodjelu; 204; 400 `SUPPORT_ASSIGNEE_UNAVAILABLE` |
| `POST /api/support-tickets/:id/take` | `podrska.preuzmi` | dodjela sebi; 204 |
| `PUT /api/support-tickets/:id/notes` | `podrska.uredi-napomene` | `{ internalNotes, version }`, prazno briše; 200 `{ notesVersion }`; 409 `SUPPORT_NOTES_VERSION_CONFLICT` |
| `GET /api/user-access` | `osobe-ekrani.pregled` | 200 lista |
| `GET /api/users/:id/access` | `osobe-ekrani.pregled` | 200 paketi i akcije osobe |
| `PUT /api/users/:id/access` | `osobe-ekrani.dodijeli` | 204 |
| `GET /api/user-banks?year=` | `osobe-banke.pregled` | 200 lista osoba: dodijeljene banke i banke iz tima u toj godini; `q` traži ime i email, a `bank` osobe koje je imaju na bilo koji način |
| `GET /api/users/:id/banks?year=` | `osobe-banke.pregled` | 200 isto za jednu osobu |
| `PUT /api/users/:id/banks` | `osobe-banke.dodijeli` | 204; tijelo `year` i `bankIds` je cijelo novo stanje te godine; 404 `BANK_YEAR_NOT_FOUND` |
| `GET /api/banks` | `banke.pregled` | 200 lista s godinama svake banke; filteri `status` i `year`, a `q` traži mjesto i OB ID bez razlike u kvačicama |
| `GET /api/banks/:id` | `banke.pregled` | 200 detalji i verzija |
| `POST /api/banks` | `banke.kreiraj` | 201 `{ id }`; pravi i praznu tekuću godinu; 409 `BANK_PLACE_TAKEN`, `BANK_CODE_TAKEN`, `BANK_SLUG_TAKEN` |
| `PUT /api/banks/:id` | `banke.uredi` | 204; 409 i `BANK_VERSION_CONFLICT` |
| `POST /api/banks/:id/years` | `banke.dodaj-godinu` | 204; 409 `BANK_YEAR_NOT_NEXT`, `BANK_YEAR_TOO_FAR` |
| `GET /api/banks/:id/years/:year` | `banke.pregled` | 200 podaci godine s logotipima, budžet i verzija; 404 `BANK_YEAR_NOT_FOUND` |
| `PUT /api/banks/:id/years/:year/details`, `/budget` | `banke.uredi-godinu` | 200 `{ version }`; 409 `BANK_VERSION_CONFLICT` |
| `GET /api/banks/:id/years/:year/team` | `banke.pregled` | 200 tim s ulogama |
| `POST /api/banks/:id/years/:year/team` | `banke-ljudi.dodijeli` | 204; 409 `BANK_TEAM_ALREADY_MEMBER`, `BANK_TEAM_ROLE_CONFLICT`, `BANK_TEAM_ONE_BANK_ROLE`, `BANK_TEAM_PERSON_NOT_ACTIVE`; 403 `ACCESS_OWN_ACCESS` |
| `DELETE /api/banks/:id/years/:year/team/:userId` | `banke-ljudi.dodijeli` | 204; 404 `BANK_TEAM_MEMBER_NOT_FOUND`; 403 `ACCESS_OWN_ACCESS` |
| `GET /api/bank-people` | `banke-ljudi.pregled` | 200 osobe koje su u nekoj banci u godini `year` (obavezna), s bankama; filteri `bank` i `teamRole`, a `q` traži ime i email |
| `GET /api/bank-people/:id?year=` | `banke-ljudi.pregled` | 200 osoba i njene banke u toj godini |
| `GET /api/team-candidates?year=` | `banke-ljudi.dodijeli` | 200 sve aktivne osobe, i one bez banke, za dodavanje na kartici Tim; `q` traži ime i email |
| `POST /api/bank-people/bulk-add` | `banke-ljudi.dodijeli` | 200 `{ added, skipped }`; tijelo `year`, `userIds` (do 500) i `bankIds` (do 100); 403 `ACCESS_OWN_ACCESS` |
| `POST /api/bank-people/bulk-remove` | `banke-ljudi.dodijeli` | 200 `{ removed }`; tijelo `year`, `userIds`, `bankIds`; 403 `ACCESS_OWN_ACCESS` |
| `GET /api/bank-options?year=` | `banke-ljudi.pregled` ili `osobe-banke.pregled` | 200 banke koje imaju tu godinu |
| `GET /api/public-banks?status=&q=` | javna | 200 lista: `slug`, `place`, `logo`; `status` je `active` (zadano) ili `inactive`, a `q` traži naziv bez razlike u kvačicama |
| `GET /api/public-banks/:slug` | javna | 200 banka bilo kojeg statusa, s logom i javnim godinama; 404 `BANK_NOT_FOUND` |
| `GET /api/public-banks/:slug/years/:year` | javna | 200 opis, imena, plan i tim godine, bez emaila, telefona, protokola i ID-a osobe; 404 `BANK_YEAR_NOT_FOUND`, i za buduću godinu |
| `GET /api/calls` | `pozivi.pregled` | 200 lista s budžetom i brojem banaka; filteri `grantType`, `year`, `status` (onaj koji poziv trenutno ima), `applicationsFrom` i `applicationsTo` (period prijava), a `q` traži naslov bez razlike u kvačicama |
| `GET /api/calls/:id` | `pozivi.pregled` | 200 poziv kako ga čita forma, s bankama i verzijom; 404 `CALL_NOT_FOUND` |
| `POST /api/calls` | `pozivi.uredi` | 201 `{ id }`; 409 `CALL_SLUG_TAKEN`, `CALL_BANK_NOT_ELIGIBLE` |
| `PUT /api/calls/:id` | `pozivi.uredi` | 204; isti 409 i `CALL_VERSION_CONFLICT` |
| `DELETE /api/calls/:id` | `pozivi.obrisi` | 204 |
| `GET /api/call-years` | `pozivi.pregled` | 200 godine koje ima bar jedna banka, od najnovije |
| `GET /api/call-bank-options?year=&grantType=` | `pozivi.uredi` | 200 aktivne banke koje imaju tu godinu, s planom budžeta i brojem grantova za tu vrstu; uz `callId` i banke koje poziv već ima |
| `GET`, `PUT /api/calls/:id/page` | `javne-stranice.uredi` | cijeli sadržaj stranice poziva i verzija (`content` je `null` dok nije sačuvana); `PUT` 204, 409 `PUBLIC_PAGE_VERSION_CONFLICT` |
| `GET /api/public-calls?status=` | javna | 200 pozivi jednog statusa (obavezan), s budžetom i brojem banaka; `grantType`, `page`, `pageSize` |
| `GET /api/public-call-stats` | javna | 200 broj poziva po statusu |
| `GET /api/public-calls/:slug` | javna | 200 poziv, njegove banke s logom i budžetom, i sadržaj stranice bez sakrivenih blokova; 404 `CALL_NOT_FOUND` |
| `GET /api/articles` | `clanci.pregled` | 200 lista s kategorijama; filteri `categoryId`, `status`, `createdFrom`, `createdTo`, a `q` traži naslov i adresu bez razlike u kvačicama |
| `GET /api/articles/:id` | `clanci.pregled` | 200 članak kako ga čita forma, s verzijom; 404 `ARTICLE_NOT_FOUND` |
| `POST /api/articles` | `clanci.uredi` | 201 `{ id }`; 409 `ARTICLE_SLUG_TAKEN`, `ARTICLE_CATEGORY_UNAVAILABLE`; 400 `IMAGE_NOT_FOUND` |
| `PUT /api/articles/:id` | `clanci.uredi` | 204; iste greške i 409 `ARTICLE_VERSION_CONFLICT` |
| `DELETE /api/articles/:id` | `clanci.obrisi` | 204 |
| `PUT /api/articles/:id/page` | `clanci.uredi` | tekst članka; 204; 409 `PUBLIC_PAGE_VERSION_CONFLICT` |
| `GET /api/article-drafts/:slug` | `clanci.pregled` | 200 stranica članka bilo kojeg statusa, sa sakrivenim blokovima i verzijom teksta; 409 `PUBLIC_PAGE_CONTENT_UNREADABLE` |
| `GET /api/article-category-options` | `clanci.pregled` | 200 sve kategorije sa statusom, za formu članka i filter |
| `GET /api/article-categories`, `/:id` | `clanci-kategorije.pregled` | 200 lista po redoslijedu (filteri `status`, `createdFrom`, `createdTo`, `q`), odnosno kategorija s verzijom; 404 `ARTICLE_CATEGORY_NOT_FOUND` |
| `POST /api/article-categories`, `PUT /:id` | `clanci-kategorije.uredi` | 201 `{ id }`, odnosno 204; 409 `ARTICLE_CATEGORY_NAME_TAKEN`, `ARTICLE_CATEGORY_SLUG_TAKEN`, a za izmjenu i `ARTICLE_CATEGORY_VERSION_CONFLICT` |
| `DELETE /api/article-categories/:id` | `clanci-kategorije.obrisi` | 204; članci ostaju |
| `GET /api/public-articles?categoryId=` | javna | 200 objavljeni članci objavljene kategorije (obavezna), od najstarijeg; `page`, `pageSize` |
| `GET /api/public-article-categories` | javna | 200 objavljene kategorije po redoslijedu |
| `GET /api/public-articles/:slug` | javna | 200 objavljen članak bez sakrivenih blokova; 404 `ARTICLE_NOT_FOUND` |
| `GET /api/quizzes` | `kvizovi.pregled` | 200 lista s brojem sekcija i pitanja; filteri `type` i `status`, a `q` traži naslov |
| `GET /api/quizzes/:id` | `kvizovi.pregled` | 200 cijeli kviz s verzijom; `isInSubmissions` kaže koje se pitanje, odgovor ili rezultat ne može obrisati |
| `POST /api/quizzes`, `PUT …/:id` | `kvizovi.uredi` | 201 `{ id }`, 204; 409 `QUIZ_SLUG_TAKEN`, `QUIZ_VERSION_CONFLICT`, a za objavljen kviz i `QUIZ_SLUG_REQUIRED`, `QUIZ_BANKS_REQUIRED` |
| `PUT /api/quizzes/:id/banks` | `kvizovi.uredi` | 204; tijelo `bankIds` i `version` |
| `POST /api/quizzes/:id/duplicate` | `kvizovi.uredi` | 201 `{ id }`; kopija je nacrt bez adrese |
| `PUT /api/quizzes/:id/status` | `kvizovi.objavi` | 204; 409 `QUIZ_STATUS_NOT_ALLOWED`, `QUIZ_SLUG_REQUIRED`, `QUIZ_BANKS_REQUIRED` |
| `DELETE /api/quizzes/:id` | `kvizovi.obrisi` | 204; 409 `QUIZ_HAS_SUBMISSIONS` |
| `GET /api/quiz-bank-options` | `kvizovi.uredi` | 200 aktivne banke i one koje kviz već ima; `quizId` je obavezan |
| `GET /api/quiz-options` | uređivanje javnih stranica, pravnih stranica ili članaka | 200 objavljeni kvizovi za blok |
| `GET /api/quiz-submission-quizzes` | `rezultati-kvizova.pregled` | 200 kvizovi za izbor na ekranu rezultata |
| `GET /api/quiz-submissions?quizId=` | `rezultati-kvizova.pregled` | 200 lista; filteri `respondent`, `resultType`, `bankId`, `submittedFrom`, `submittedTo`, a `q` traži ime i email |
| `GET /api/quiz-submissions/:id` | `rezultati-kvizova.pregled` | 200 jedno popunjavanje sa svim odgovorima |
| `GET /api/quiz-submission-stats?quizId=` | `rezultati-kvizova.pregled` | 200 broj izbora po odgovoru, uz iste filtere |
| `GET /api/quiz-submission-export?quizId=` | `rezultati-kvizova.izvezi` | 200 Excel, uz iste filtere; 409 `QUIZ_TOO_MANY_TO_EXPORT` preko 50.000 redova |
| `GET /api/quiz-submissions/:id/pdf` | `rezultati-kvizova.izvezi` | 200 PDF jednog popunjavanja |
| `GET /api/public-quizzes/:slug` | javna | 200 objavljen kviz s verzijom, bez bodova, raspona, oznaka i sakrivenih odgovora; 404 `QUIZ_NOT_AVAILABLE` (i na druge dvije javne rute) |
| `POST /api/public-quizzes/:slug/email-check` | javna | 200 da li email ima račun i da li je kviz već popunjen |
| `POST /api/public-quizzes/:slug/submissions` | javna | 201 naziv i opis rezultata; 409 `QUIZ_CHANGED_WHILE_FILLING` kad `version` nije zadnja, a ostala pravila su u dijelu 7, „Kvizovi“ |
| `GET /api/notification-templates` | `sabloni-obavijesti.pregled` | 200 lista; filteri `action`, `changedFrom`, `changedTo`, a `q` traži naslov |
| `GET /api/notification-templates/:id` | `sabloni-obavijesti.pregled` | 200 naslov, tekst, početni tekst iz koda i verzija; 404 `NOTIFICATION_TEMPLATE_NOT_FOUND` |
| `POST /api/notification-templates/:id/preview` | `sabloni-obavijesti.pregled` | 200 cijeli email s podacima iz primjera; ništa ne upisuje i ne šalje |
| `PUT /api/notification-templates/:id` | `sabloni-obavijesti.uredi` | 204; 409 `NOTIFICATION_TEMPLATE_VERSION_CONFLICT` |
| `GET /api/notification-emails` | `dnevnik-slanja.pregled` | 200 lista bez teksta emaila; filteri `action`, `status`, `createdFrom`, `createdTo`, a `q` traži ime i email |
| `GET /api/notification-emails/:id` | `dnevnik-slanja.pregled` | 200 email s tekstom i greškom pri slanju; 404 `NOTIFICATION_EMAIL_NOT_FOUND` |
| `GET /api/security/activity`, `/activity-stats` | `sigurnost-logovi.pregled` | 200 lista i brojevi za istu pretragu i period |
| `GET /api/security/events`, `/event-stats` | `sigurnost-dogadjaji.pregled` | 200 lista (`view` je `alerts`, `attempts` ili `changes`) i brojevi |
| `POST /api/security/events/:id/review` | `sigurnost-dogadjaji.oznaci-pregledano` | 204, i kad je već pregledano |
| `GET /api/security/own-location` | pregled ekrana Pristup ili Zemlje i domeni | 200 adresa i zemlja prijavljene osobe |
| `GET`, `POST /api/security/ip-blocks`; `PUT`, `DELETE …/:id` | `sigurnost-pristup.pregled`, `.uredi` | blokade; 400 `SECURITY_BLOCK_OWN_ADDRESS`, 409 `SECURITY_BLOCK_ALREADY_EXISTS` |
| `GET /api/security/suspicious-addresses`, `/ip-access-stats` | `sigurnost-pristup.pregled` | 200 adrese s neuspjelim pokušajima i brojevi, zadnjih 30 dana |
| `GET`, `POST /api/security/ip-exceptions`; `PUT`, `DELETE …/:id` | `sigurnost-pristup.pregled`, `.uredi` | izuzeci; 409 `SECURITY_EXCEPTION_ALREADY_EXISTS`, 400 `SECURITY_EXCEPTION_OWN_ACCESS` |
| `GET`, `POST /api/security/allowed-countries`; `DELETE …/:id` | `sigurnost-zemlje-domeni.pregled`, `.uredi` | dozvoljene zemlje |
| `GET /api/security/rejected-countries`, `/restriction-stats` | `sigurnost-zemlje-domeni.pregled` | 200 odbijeni pristupi po zemlji i brojevi |
| `GET /api/security/allowed-country-codes` | `sigurnost-zemlje-domeni.pregled` | 200 svi dozvoljeni kodovi, da ih izbor zemlje ne nudi ponovo |
| `GET`, `POST /api/security/blocked-email-domains`; `DELETE …/:id` | `sigurnost-zemlje-domeni.pregled`, `.uredi` | blokirani domeni; 201 vraća i broj postojećih računa s tog domena |

Ugovori su u `shared/api/`. „Osoba“ je `{ id, email, firstName, lastName }` (`Person`), a „prijavljena osoba“ uz to nosi `mustCompleteProfile` (`CurrentUser`); oba su u `shared/api/authContract.ts`.

### Nova ruta

Ruta se pravi kroz `actionRoute` (traži akciju iz kataloga), `authenticatedRoute`, `sessionRoute` (radi i dok osoba nije dopunila lične podatke) ili `publicRoute` (`server/http/route.ts`) i dodaje u listu ruta modula. Pristup je dio definicije i provjerava se na jednom mjestu, u `mountRoutes`.

### Redoslijed obrade zahtjeva

Sigurnosna zaglavlja → kompresija odgovora → provjera adrese i zemlje (`server/http/accessGate.ts`) → `Cache-Control: no-store` → provjera porijekla → JSON → ruta → 404 za nepoznatu API rutu → klijent → handler grešaka (`server/http/app.ts`).

### Zahtjev koji mijenja podatke

Mora imati `Origin` jednak `APP_ORIGIN`, zaglavlje `X-Requested-With: mob` i JSON tijelo. Bez prva dva odgovor je 403.

### Liste

Odgovor je `{ items, total, page, pageSize }`. Zajednički parametri su `page`, `pageSize` (zadano 20, najviše 100) i `q`; modul dodaje svoje filtere (`shared/validation/list.schema.ts`). Datumi u filterima važe po vremenu u Sarajevu (`APP_TIME_ZONE`), oba kraja su uključena.

### Greške

Svaka greška ima isti oblik:

```json
{ "error": "engleski opis", "errorKey": "COMMON_VALIDATION_FAILED", "fields": { "email": "VALIDATION_EMAIL_INVALID" } }
```

- `fields` postoji samo uz `COMMON_VALIDATION_FAILED` i nosi prvu grešku za svako polje.
- Poruku bira klijent po `errorKey`. Server nikad ne šalje bosanski tekst.
- Servis baca `AppError`. Neočekivana greška vraća 500 bez detalja, a u log ide bez parametara upita, jer mogu sadržavati lične podatke.
- Novi ključ ide u `shared/constants/errorKeys.const.ts` i u oba kataloga poruka; bez poruke `tsc` pada.

## 5. Račun i prijava

### Registracija

1. Provjera granice po IP-u, zatim domena. Blokada važi i za poddomene.
2. Osoba, profil i zapis u dnevniku upisuju se u jednoj transakciji.
3. Na email ide kod od 6 cifara koji važi 15 minuta.

Zauzet email vraća 409. Pravila polja su u `shared/validation/auth.schema.ts` i ista su za klijent i server: najmanje 16 godina (kao u Politici privatnosti i Uslovima), telefon u međunarodnom obliku (lokalni broj se pretvara u `+387…`), „Ništa od navedenog“ samo samo.

### Potvrda emaila

Traži email, **lozinku** i kod, pa odmah prijavljuje osobu. Lozinka je potrebna jer bi inače neko mogao registrovati tuđi email i zadržati važeću lozinku na računu koji je vlasnik potvrdio. Pogrešna lozinka i pogrešan kod imaju isti odgovor.

Tek poslije potvrde osoba se šalje u Brevo kontakte.

### Prijava

- Nepostojeći račun i pogrešna lozinka imaju isti odgovor i isto trajanje.
- Da je račun suspendovan ili nepotvrđen vidi se tek uz tačnu lozinku.
- Nepotvrđenom računu se šalje novi kod, osim ako je dostignuta neka od granica za slanje.
- **Povratak na stranicu** s koje je osoba krenula na prijavu ide kroz parametar `povratak` u adresi (`useReturnAfterSignIn`). Zadržava se kroz registraciju, potvrdu emaila, zaboravljenu lozinku i dopunu podataka. Vrijednost može napisati bilo ko, pa `safeReturnPath` prima samo putanju unutar aplikacije; sve ostalo vodi na Početnu. Stranica koja šalje na prijavu link pravi s `withReturnPath`. Zaštićeni ekrani povratak za sada ne dodaju, kao ni u starom sistemu.

### Dopuna podataka

Račun koji nema red u `user_profiles` (uvezen iz starog sistema ili ga je napravio system admin) mora dopuniti lične podatke; system admin je izuzet.

- Uslov je jedan SQL izraz (`mustCompleteProfile` u `auth/user.repository.ts`) i čita se uz sesiju, pa svaki zahtjev zna stanje bez dodatnog upita.
- Dok podaci nisu dopunjeni, `actionRoute` i `authenticatedRoute` vraćaju 403 `AUTH_PROFILE_INCOMPLETE`. Rade samo `sessionRoute` rute (`/api/auth/me`, `/api/auth/profile`), javne rute i odjava.
- `POST /api/auth/profile` prima ime, prezime, telefon, grad, datum rođenja, spol, grupe i prihvatanje uslova, s istim pravilima kao registracija (`completeProfileSchema`). Upisuje profil, potvrđeno ime i datume prihvatanja uslova ako ih nema, pa osobu šalje u Brevo kao kontakt.
- Na klijentu `ProfileGate` vodi na `/dopuni-podatke` sa svake stranice osim javnih i stranice za novu lozinku preko linka; do dopune nema menija ni čitanja prava.

### Nova lozinka

- Zahtjev za kod uvijek odgovara isto, postojao račun ili ne.
- Kod ima 8 cifara i važi 15 minuta.
- Nova lozinka briše sve sesije i sve kodove osobe, potvrđuje email i ne prijavljuje osobu.
- Ako email do tada nije bio potvrđen, brišu se lični podaci i prihvatanje uslova iz registracije (`discardUnverifiedRegistration`): registraciju s tuđim emailom mogao je započeti bilo ko. Vlasnik emaila ih upisuje sam, na „Dopuni podatke“, i tek tada postaje Brevo kontakt.
- **Link od system admina** (`userPasswordReset.service.ts`): adresa `/nova-lozinka#link=<ID osobe>.<token>`. Token ima 256 nasumičnih bita, u bazi je samo njegov heš (`auth_codes`, namjena `password_reset_link`) i važi 24 sata. Stoji iza `#`, pa ga browser ne šalje serveru. Troši se jednom; novi link, promjena emaila, suspenzija i brisanje gase raniji. Pogrešan token se ne broji, jer se ne može pogoditi, a brojanje bi svakome dalo da poništi tuđi link. Šalje se samo aktivnom računu; trenutna lozinka i prijave ostaju dok osoba ne postavi novu.

### Vlastiti račun (Moj profil i Postavke)

Plan: `docs/plan/07-profil-postavke.md`. Server: `server/modules/account/`, klijent: `client/src/modules/account/`.

- Rute rade samo nad osobom iz sesije i ne primaju ID, pa nemaju akciju u katalogu.
- **Profil:** osoba mijenja ime, prezime, telefon, grad, datum rođenja i spol, po istim pravilima kao u registraciji (`personNameShape` i `personalDataShape` u `shared/validation/auth.schema.ts`). Email i pripadnost grupama se ne mijenjaju. Poslije izmjene se osvježava kontakt u Brevu.
- Račun bez ličnih podataka (system admin) šalje `personal: null` i mijenja samo ime. Zahtjev koji se ne slaže s računom dobija 409 `USER_PERSONAL_DATA_MISMATCH`.
- **Postavke obavještenja** (kartica na „Moj profil“): in-app i email obavijesti, obje uključene dok ih osoba ne isključi (`users.notif_in_app`, `users.notif_email`). Izmjena se čuva čim se prekidač pomjeri. Slanje ih još ne čita: danas idu samo emailovi o računu (kodovi i link za lozinku), a oni se, kao u starom sistemu, ne isključuju. Prva obavijest iz dijela 2b mora provjeriti obje kolone.
- **Promjena lozinke:** traži trenutnu lozinku. Briše ostale sesije i sve kodove osobe; sesija iz koje je promijenjena ostaje.
- **Deaktivacija:** traži lozinku. Račun postaje suspendovan, sesije i kodovi se brišu, a u `access_audit` se upisuje `user_suspended` s osobom kao autorom. Vraća ga system admin na ekranu Korisnici. System admin svoj račun ne može deaktivirati.
- Pogrešna lozinka u obje radnje broji se zajedno, po osobi (dio 8).
- Postavke imaju četiri dijela, svaki na svojoj adresi (`SETTINGS_ROUTE`): `/postavke`, `/postavke/sigurnost`, `/postavke/privatnost`, `/postavke/racun`.
- Slika profila, datum izmjene lozinke i brisanje računa dolaze u fazi 2 plana.

### Sesije

- Token je 32 nasumična bajta u `HttpOnly` kolačiću (`__Host-mob_session`, u razvoju `mob_session`). U bazi je samo njegov SHA-256 heš.
- Sesija traje najviše 30 dana, ili 7 dana bez aktivnosti. Osoba ima najviše 10 sesija; nova briše najstariju.
- Svaki zahtjev provjerava sesiju i stanje osobe. Suspendovana ili obrisana osoba dobija 401 odmah.
- Sesija nosi samo osobu, nikad prava.

### Lozinke i kodovi

- Lozinka: bcrypt, cost 12; najmanje 8 znakova, veliko i malo slovo, broj i specijalni znak; najviše 72 bajta.
- Kod se u bazi čuva kao HMAC s `HMAC_SECRET`, vezan za osobu i namjenu. Novi kod poništava stari. Kod za potvrdu propada poslije 5 pogrešnih unosa, a kod za novu lozinku poslije 20.

## 6. Prava pristupa

Katalog u `shared/access/catalog.ts` je jedini izvor: modul → ekran → akcije. Svaki ekran ima akciju pregleda, a svaka druga akcija istog ekrana je povlači sa sobom. Kod provjerava akciju, nikad ulogu.

Pored system admina postoje samo 4 uloge (`shared/constants/teamRole.const.ts`): asistent, koordinator, voditelj i savjetnik. Svaka ima svoj sistemski paket s istim ključem. Akcije mu bira system admin na ekranu „Paketi“, a ne može se preimenovati, obrisati ni ručno dodijeliti. Osoba ga dobija kad joj se na banci dodijeli uloga.

Paket uloge važi samo za banku i godinu u kojoj osoba ima ulogu, pa prima samo akcije ekrana označenih u katalogu s `isBankScoped` (`TEAM_ROLE_CATALOG`, `isTeamRoleAction`). Drugu akciju server odbija (`PACKAGE_ROLE_ACTION_NOT_ALLOWED`), a forma paketa je ne nudi. Takvog ekrana još nema, pa su paketi uloga prazni. Oznaku dobija prvi ekran čije rute provjeravaju banku i godinu; s njim dolazi i provjera opsega u `can()`.

System admin je izvan ovoga (ispod). Svaka druga osoba ima uniju akcija iz: svojih paketa, paketa „Korisnička zona“ (imaju ga svi, bez dodjele) i pojedinačnih akcija. `can()` to čita iz baze na svaki zahtjev, bez keša, pa svaka izmjena važi odmah.

Pri startu servera katalog se upiše u `access_actions` i naprave se sistemski paketi koji nedostaju („Korisnička zona“ i 4 paketa uloga).

### System admin i njegovi ekrani

System admin se prepoznaje po oznaci `users.is_system_admin`, a ne po paketu. Uvijek ima sve akcije ekrana s `isSystemAdminOnly` (`SYSTEM_ADMIN_ACTION_KEYS`) i samo njih; paketi i pojedinačne akcije na njega ne utiču. Zato ga nema na ekranu „Osobe i ekrani“, a na ekranu „Korisnici“ umjesto paketa ima oznaku „System admin“. `/api/moj-pristup` klijentu šalje `isSystemAdmin`.

„Korisnici“, „Osobe i banke“, „Osobe i ekrani“, „Paketi“ i četiri ekrana Sigurnosti u katalogu imaju `isSystemAdminOnly: true`. Zato:

- vidi ih i koristi samo system admin; drugima ih nema u meniju, a server vraća `ACCESS_FORBIDDEN`;
- njihove akcije se ne mogu staviti u paket (ni u „Korisničku zonu“) ni dodijeliti osobi: sheme primaju samo `GRANTABLE_ACTION_KEYS`, a forme nude samo `GRANTABLE_CATALOG`;
- kad bi u bazi ipak stajale u nečijem paketu, ne bi važile: upiti čitaju samo akcije koje prolaze `isGrantableAction`.

### Pravila za izmjene

Zajednička pravila su u `server/modules/access/accessRules.service.ts` i moduli ih moraju zvati u transakciji izmjene. Naziv sistemskog paketa i brisanje paketa koji neko ima provjerava `packages.service.ts`.

- Pakete, pristup osoba i stanje računa mijenja samo system admin.
- Ni system admin ne mijenja vlastiti pristup. Vlastiti račun niko ne suspenduje.
- Sistemskim paketima se mijenjaju samo akcije; paketu uloge samo akcije s opsegom banke.
- System admin je samo jedan i pravi ga isključivo seed. Aplikacija oznaku ne može ni dati ni oduzeti, a admin ne može suspendovati sebe.
- Paket koji neko ima se ne može obrisati.

Zaključava se prvo osoba, pa paketi; stanje „prije“ se čita tek poslije zaključavanja, a upisuje se samo razlika. `PUT` nosi cijelo novo stanje: kad dvije osobe istovremeno uređuju isto, važi zadnji upis.

Suspenzija odmah briše sesije i kodove te osobe.

### Klijent

`useMyAccess` čita `/api/moj-pristup`, a ponovo ga čita kad se prozor vrati u fokus i kad server vrati `ACCESS_FORBIDDEN`. `useCan` samo prikazuje ili krije dugmad; odluku uvijek donosi server. `ScreenRoute` bez prava pokazuje „Nemaš pristup“.

### Nova akcija ili ekran

1. Dodaj ključ u `shared/access/catalog.ts`. Ključ se poslije ne preimenuje, jer stoji u bazi. Za novi ekran odredi i `isSystemAdminOnly` i `group` (podmeni, ili `null`).
2. Dodaj naziv u `client/src/i18n/locales/bs/access.ts` i `en/access.ts`.
3. Za novi ekran dodaj adresu u `SCREEN_ROUTE` i stranicu u `SCREEN_PAGE` (`client/src/app/`). Meni se pravi sam.
4. Rute napravi kroz `actionRoute`.

Migracija nije potrebna.

## 7. Klijent

| Folder u `client/src/` | Uloga |
|---|---|
| `app/` | adrese, ekrani, okvir s menijem, podešavanje upita |
| `api/` | jedini ulaz prema serveru i ključevi upita |
| `components/` | zajedničke komponente bez domene: `ui`, `form`, `list` |
| `modules/` | ekrani po domeni |
| `i18n/` | katalozi |

- Adrese stranica su na bosanskom i iste za sve jezike.
- Forme idu kroz `useApiForm`: ista zod shema kao na serveru, greška servera uz polje na koje se odnosi.
- Filteri liste su u `FilterBar` (`components/list/filters.tsx`): mreža jednakih kolona s natpisom iznad svakog polja. Pretraga i rasponi zauzimaju dvije kolone. Raspon datuma je jedno polje (`components/list/DateRangeFilter.tsx`): otvara kalendar (`react-day-picker`) u kojem prvi klik bira početak (lista je tada „od“ tog dana), drugi kraj, a naredni počinje novi raspon. Kartica polja (`Popover` s `anchor="field"`) lebdi iznad stranice uz dugme i ne pomjera tabelu. Glavna radnja ekrana stoji u svom redu iznad filtera.
- Liste idu kroz `useListQuery` i `ListView`; tabela na uskom ekranu postaje niz kartica.
- Fajl s podacima (Excel, PDF) preuzima se kroz `apiDownload`, ne kao link, pa greška servera ostaje poruka na ekranu.
- Svaki poziv servera ide kroz TanStack Query (`useQuery`, `useMutation`), i iz forme, jer se 401, 403 i „ne postoji“ obrađuju na jednom mjestu (`app/queryClient.ts`). Forme računa prije prijave su izuzetak.
- Kad paket, osoba ili banka više ne postoji, liste se same osvježe.
- `zodConfig.ts` se uvozi prvi: isključuje `new Function` u zodu, koji CSP u produkciji odbija.
- 401 vraća osobu na prijavu. Pri prijavi i odjavi se brišu podaci prethodne osobe iz memorije.
- Boje i mjere su tokeni u `client/src/index.css`, a prelazi boja su `@utility` u istom fajlu.
- Ekran iz kataloga stoji u `ScreenPage` (zaglavlje s mjestom u meniju i bijela kartica), prijava, registracija, potvrda emaila i nova lozinka u `AuthPage`, a dopuna ličnih podataka i poruke u `PageCard`.
- Ekrani iz kataloga se učitavaju tek kad se otvore (`lazy` u `app/screens.const.ts`); grešku pri otvaranju ekrana (npr. kod se nije preuzeo) hvata `ScreenLoadBoundary` i nudi ponovni pokušaj. U produkciji server komprimuje odgovore, a fajlovi iz `/assets` (ime nosi otisak sadržaja) se u browseru čuvaju godinu dana.
- Forma u prozoru (`FormDialog`) se ne zatvara dok slanje traje. Enter u pretrazi i u polju bloka stranice ne šalje formu (`preventEnterSubmit`).
- Svaki `Dialog` ima svoju oblast za najave čitaču ekrana, jer čitač ne čita ostatak stranice dok je prozor otvoren. Poruka poslije radnje (`Alert`) se dovodi u vidljivi dio ekrana.
- Pregled i uređivanje se otvaraju u `Dialog` s `layout="panel"` (s desne strane, a ispod 1024 px preko cijele širine), potvrda s `center`, meni na uskom ekranu s `drawer`.
- Stranice bez sadržaja su u `app/placeholderPages.const.ts`. Kad modul dođe, red se briše i stranica dobija svoju rutu. Javne (`PUBLIC_PLACEHOLDER_PAGES`) vidi svako i imaju samo poruku, bez zaglavlja ekrana; ostale (`PLACEHOLDER_PAGES`) traže prijavu (`SignedInRoute`).
- Na adresi `/` svi vide landing stranicu. Osoba poslije prijave dolazi na Početnu (`/pocetna`); logo uvijek vodi na landing.
- Javne stranice (`isPublicRoute` u `client/src/app/clientRoutes.const.ts`) prijavljena osoba vidi kao posjetilac: bez bočnog menija, obavještenja, poruka i „Šta čeka mene“. U headeru umjesto „Prijava“ i „Registracija“ ima „Nazad u moj prostor“, koje vodi na zadnju otvorenu stranicu njenog prostora (`useReturnPath`), a poslije osvježavanja na Početnu. Filteri lista se pri povratku ne pamte. Nova javna stranica se dodaje u `PUBLIC_ROUTES`.
- Početna pozdravlja osobu; ko vidi ekran „Korisnici“, vidi i broj aktivnih računa i registracija u zadnjih 7 dana. Osoba bez ijednog ekrana vidi poruku da joj ništa nije dodijeljeno.
- Početni tekst politike privatnosti, uslova korištenja i stranice „Sigurnost plaćanja“ (`/sigurnost-placanja`) je isti kao u starom sistemu, osim alata u dijelu 11 Politike („Kolačići i praćenje“). Mijenja ga samo osoba s akcijom `pravne-stranice.uredi`, u editoru.

### Korisnici

Ekran je samo za system admina (`client/src/modules/users/`, `server/modules/users/`). Svaka radnja ima svoju akciju u katalogu, a vlastiti račun se ovdje ne može mijenjati, suspendovati ni obrisati.

- **Lista:** najnovije registrovani prvo; klik na zaglavlje kolone „Datum registracije“ mijenja smjer (`USER_SORT`, `sort` u `Column` tabele; na uskom ekranu je isto dugme iznad kartica). Pretraga po imenu ili emailu; filteri stanje, spol, datum rođenja i datum registracije. Zadnja prijava se vidi samo u panelu osobe. Svaki filter ima svoju kolonu u tabeli; račun bez ličnih podataka u kolonama Spol i Datum rođenja ima „Nema“. Datum rođenja je jedno polje (`modules/users/BirthRangeFilter.tsx`): za „od“ i „do“ se bira godina, a mjesec i dan po želji; bez njih raspon pokriva cijelu godinu, odnosno mjesec. Paketi osobe se vide u pregledu osobe, a filter po paketu je na ekranu „Osobe i ekrani“.
- **Panel osobe:** u redu je jedno dugme. Olovka otvara panel (`EditUserDialog`) u kojem je gore forma, a ispod, samo za čitanje, stanje računa, datum registracije, zadnja prijava i paketi, zatim radnje nad računom (reset lozinke, suspenzija ili aktivacija, brisanje; `useAccountActions`) i historija pristupa. Vlastiti račun, koji se ovdje ne uređuje, ima oko i isti sadržaj samo za čitanje (`UserDetailsDialog`).
- **Novi račun** (`userAccount.service.ts`): ime, prezime, email i privremena lozinka koju admin sam prenosi osobi. Račun je odmah aktivan i potvrđen, bez ličnih podataka i bez prihvaćenih uslova, kao u starom sistemu.
- **Izmjena:** ime, prezime, email i lični podaci, ako ih račun ima. Upisuje se samo stvarna promjena, a u historiji ostaju nazivi promijenjenih polja, bez vrijednosti. Promjena emaila briše kodove i sve prijave osobe i mijenja kontakt u Brevu (stari se uklanja).
- **Brisanje** (`userDeletion.service.ts`) se ne može poništiti. U jednoj transakciji: brišu se sesije, kodovi, lični podaci i sve dodjele (paketi, akcije, banke, timovi); u dnevnicima aktivnosti, sigurnosnih događaja i emailova i u porukama podršci (i onim poslanim bez prijave s istog emaila) nestaju adresa, IP, uređaj, naslov i tekst emaila; račun dobija ime „Deleted User“, email `deleted_<id>@deleted.local` i `deleted_at`. Red ostaje radi historije, a email se može ponovo registrovati. Šta je račun imao ostaje u `access_audit` (`user_deleted`). Kontakt potvrđenog računa se uklanja iz Breva. Tekst i slike poruka podršci ostaju. Modul koji doda tabelu s ličnim podacima dodaje svoj korak u `anonymiseUser`.
- **Historija pristupa** u panelu osobe čita `access_audit` te osobe, najnovije prvo, s nazivima paketa i banaka. Historija obrisanog računa se ne prikazuje.

### Osobe i ekrani

Ekran je samo za system admina (`client/src/modules/user-access/`, `server/modules/user-access/`). Lista ima sve neobrisane osobe osim system admina, po prezimenu i imenu, s pretragom po imenu ili emailu.

- **Kolona „Paketi“** pokazuje pakete uloga koje osoba ima u timu bilo koje banke i godine (`bank_team`), pa ručno dodijeljene pakete (`user_packages`). „Korisnička zona“ se ne navodi, jer je imaju svi. Osoba bez ijednog ima „Bez dodijeljenog paketa“. Isto se vidi u panelu osobe na ekranu „Korisnici“ (`findHeldPackagesOfUsers`).
- **Filter „Paket“** (`package` u adresi) nudi „Bez dodijeljenog paketa“ (`NO_PACKAGE`), četiri paketa uloga i pakete koje je napravio admin; „Korisnička zona“ nije u izboru. Paket uloge vraća osobe s tom ulogom u bilo kojoj banci i godini, isto kako ih broji lista paketa. Uslovi su u `server/modules/access/people.repository.ts` (`holdsPackage`, `holdsNoPackage`).
- Iste opcije (`GET` `API_ROUTES.PACKAGES.OPTIONS`) koristi i izbor „Kopiraj akcije iz paketa“ pri pravljenju novog paketa, pa se akcije mogu kopirati i iz paketa uloge.
- **Panel za uređivanje** (`EditUserAccessDialog`) pokazuje „Korisničku zonu“ i pakete uloga osobe kao žute kartice samo za čitanje (napomene „Imaju ga svi“ i „Kroz ulogu u timu banke“); ne mogu se ukloniti ni dodati. Akcije paketa uloge se u izboru akcija ne zaključavaju, jer važe samo za banku i godinu uloge. Server ih šalje odvojeno, u `teamRolePackages`.
- Pojedinačne akcije osobe se vide samo u panelu za uređivanje, ne u listi.

### Banke

Ekran „Banke“ (`/banke`, modul „Omladinske banke“) je spisak svih banaka: ko ima akciju, ima je za sve banke. Akcije `banke.*` dodjeljuje system admin; sam ovaj ekran nema. Forma upisuje samo mjesto, a „Omladinska banka“ dodaje prikaz. `PUT` nosi verziju s kojom je forma otvorena, pa server odbija izmjenu nastalu na starim podacima. Kod je u `server/modules/banks/` i `client/src/modules/banks/`.

- **Godina** se otvara klikom u listi: „Podaci godine“ i „Budžet“ se čuvaju odvojeno, a dijele istu verziju. Panel poslije čuvanja ostaje otvoren. Nesačuvane izmjene traže potvrdu (`useLeaveGuard`).
- **Nova godina** je uvijek najnovija + 1, najviše 5 godina iza tekuće. Forma se otvori s podacima najnovije godine (i protokolima), a godina se upisuje tek na „Sačuvaj“; plan budžeta tada prepisuje server, uz zaključan red banke.
- **Nijedno polje** godine ni budžeta nije obavezno. Prazan ili nulti iznos plavog granta znači 1.000 odnosno 6.000 KM (`blueGrantLimits`), a prazan narandžasti znači da granice nema.
- **Iznosi** se unose sa zarezom ili tačkom za decimale; „1.500“ se odbija, jer nije jasno šta znači.
- **Adresa javne stranice** (`slug`) kod nove banke prati mjesto (`bankSlugFromPlace`) dok je osoba sama ne promijeni. Kod postojeće banke promjena mjesta je ne mijenja, da link ostane isti. Zauzetu adresu server javlja uz polje. Ikona linka u listi otvara javnu stranicu.
- **Logotipi** („Logo OB“ i „Logo OOG“) su u „Podacima godine“ i nisu obavezni. Slika se šalje odmah, a uz godinu se upisuje na „Sačuvaj“, u istoj transakciji (`bankLogos.repository.ts`). Nova godina se otvori s logotipima najnovije.

### Javne stranice banaka

Lista je na `/omladinske-banke`, a stranica banke na `/omladinske-banke/:slug`. Kod je u `server/modules/banks/public/` i `client/src/modules/banks/public/`.

- **Lista** nudi aktivne (zadano) i neaktivne banke; banke u pripremi nisu na listi. Stranica se otvara za banku bilo kojeg statusa, kao u starom sistemu.
- **Javne godine** su godine do tekuće. Banka koja ima samo buduće nema šta prikazati, pa stoji poruka. Pravilo je u SQL-u (`isPublicYear`), pa plan sljedeće godine nije dostupan ni direktnim pozivom.
- **Logo** je iz najnovije godine banke, i kad je ona u budućnosti; logo općine ima prednost pred logom banke (`findPublicLogos`). Bez loga stoji prvo slovo mjesta. Isti logo je i na kartici banke na stranici poziva.
- **Opis, imena, tim i plan** su iz izabrane godine. „Odobreni budžet“ je zbir svih šest planiranih iznosa, a „Ukupno planirano“ samo projekti i biznisi.
- **Lični podaci:** servis polja za javni odgovor navodi jedno po jedno, da se novo polje godine ili osobe ne objavi samo od sebe.
- **„Uredi banku“** vidi osoba s akcijom `banke.uredi`; otvara ekran Banke u novoj kartici.
- **SEO** (`bankHead.service.ts`): naslov je naziv banke, opis je opis najnovije javne godine, a slika logo. Adresa banke koja ne postoji nema javne oznake.
- **Još nema:** prijave i odobreni grantovi, SDG ciljevi, volonteri i korisnici (čeka prijave); uplate, potrošnja, realizacija budžeta, donatori i donacije (čeka finansije); slika i link na profil osobe (čeka javni profil).

### Tim banke i Ljudi

Kartica „Tim“ u panelu godine i ekran „Ljudi“ (`/banke-ljudi`) čitaju i pišu istu tabelu `bank_team`. Izmjene traže `banke-ljudi.dodijeli`; bez nje je kartica Tim samo pregled.

- **Pravila** (`shared/access/teamRules.ts`, zajednička za server i prikaz, i `server/modules/banks/team/bankTeam.service.ts`): osoba u jednoj godini ima jednu ulogu; u više banaka može biti samo voditelj ili voditeljica; dodaje se samo aktivan račun s potvrđenim emailom; niko ne mijenja vlastitu dodjelu; system admin ne može biti u timu. Provjerava se uz zaključan red osobe.
- Ekran „Ljudi“ pokazuje samo osobe koje su te godine u nekoj banci. Osoba bez banke se dodaje na kartici Tim.
- Ekran „Ljudi“ nudi samo aktivne banke koje imaju izabranu godinu, i u filteru i pri dodjeli. U listi piše broj banaka osobe, a nazivi su u panelu (kao u starom sistemu). Na kartici Tim status banke nije uslov, kao ni u starom sistemu.
- Izmjena se upisuje odmah. Uklanjanje traži potvrdu, jer osoba gubi prava uloge za tu banku i godinu.
- **Grupno** (`bulkTeam.service.ts`): osobe se označavaju kroz više stranica liste, a promjena godine briše izbor. U novoj banci osoba dobija ulogu koju već ima te godine. Dodjela koju pravila ne dopuštaju se preskače, a pregled prije čuvanja kaže zašto. Server pravila računa ponovo, nad zaključanim osobama. Svaka dodjela ima svoj zapis u `access_audit`.
- Prava uloge još ne daju ništa: računaće ih helper za opseg, uz prvu akciju koja važi po banci.
- Na ekranu „Paketi“ broj osoba uz paket uloge su osobe koje tu ulogu imaju u bilo kojoj banci i godini.

### Osobe i banke

Ekran `/osobe-banke` (samo system admin) osobi za izabranu godinu dodjeljuje banke bez uloge i piše u `user_banks`. Lista prikazuje samo broj dodijeljenih banaka i ulogu osobe u timu, a koje su to banke vidi se kroz olovku. Banke iz tima se ovdje ne mijenjaju; ista banka može biti i dodijeljena i iz tima.

- Čuva se cijelo novo stanje jedne godine, a upisuje se samo razlika. „Izaberi sve banke“ uzima banke koje tada imaju tu godinu; banka dodana poslije se dodjeljuje posebno.
- Red sam ne daje pravo. Na kojim bankama važe akcije osobe računaće helper za opseg, uz prvu akciju koja važi po banci; do tada dodjela ne mijenja šta osoba vidi.

### Pozivi

Kod je u `server/modules/calls/` i `client/src/modules/calls/` (`admin/`, `list/`, `page/`); pravila unosa su u `shared/validation/call.schema.ts`, a stari sistem je pregledan na commitu `210f4a827`.

- **Ekran „Pozivi“** (`/upravljanje-pozivima`, modul „Omladinske banke“) ima akcije `pozivi.pregled`, `pozivi.uredi` (novi poziv i izmjena) i `pozivi.obrisi`. Dodjeljuje ih system admin; sam ovaj ekran nema. Javna lista je na `/pozivi`, a stranica poziva na `/pozivi/:slug`.
- **Status** koji poziv ima računa baza pri svakom čitanju (`callStatusSql`): uz „Automatsko zatvaranje“ i oba datuma prijava iz datuma (prije početka zakazan, do kraja otvoren, poslije zatvoren), inače ručno izabran. Zato nema posla koji ga mijenja po satu, a lista, filter i javne stranice daju isto. Prijave se primaju samo dok je poziv otvoren i unutar datuma (`isAcceptingApplicationsSql`).
- **Budžet** poziva je zbir planova njegovih banaka za godinu poziva: namjena „projekti“ za narandžasti, „biznisi“ za plavi, oba izvora (`GRANT_BUDGET_CATEGORY`). Ne čuva se, pa izmjena plana banke odmah mijenja i budžet poziva.
- **Vrijeme** u formi (`YYYY-MM-DDTHH:mm`) uvijek znači vrijeme u Sarajevu, bez obzira na zonu browsera (`shared/time/appTime.ts`).
- **Adresa stranice** (`slug`) u novom pozivu prati naslov dok je osoba sama ne promijeni (`slugFromTitle`); pri uređivanju se ne mijenja sama, da postojeći linkovi ostanu ispravni. Sadržaj stranice je vezan za poziv, ne za adresu.
- **Banke** se nude za izabranu godinu i vrstu granta; promjena godine ostavlja u izboru samo banke koje se i dalje nude. Server odbija banku koja nije među ponuđenim.
- **Vrsta granta** određuje polja: plavi poziv nema tim, gornju granicu godina ni crowdfunding. Forma ih tada ne prikazuje, a shema ih zanemari šta god da stigne.
- **Slika** se šalje istom rutom kao slike javnih stranica; rutu smije koristiti i ko ima `pozivi.uredi`, odnosno `clanci.uredi` za članke.
- **Stranica poziva** ima dva dijela. Naslov, opis, sliku, datume, vrstu, godinu i banke daje poziv i mijenjaju se u formi. Tekst dugmeta, tri brojke, blokove, „Trebaš pomoć?“, traku na dnu i SEO podatke uređuje na samoj stranici ko ima `javne-stranice.uredi` (`callPageSchema`), istim editorom kao ostale javne stranice. Prazna brojka prikazuje podatak poziva (budžet, broj banaka, godine).
- **Zaglavlje za pretraživače i dijeljenje** (`callHead.service.ts`): SEO podaci stranice poziva, a gdje su prazni, naslov, opis i slika poziva. Nepostojeći poziv dobija `noindex`.
- **Javna lista** čita svaki status posebno (`/api/public-calls?status=`), a zatvorene po stranicama od `PUBLIC_CALLS_PAGE_SIZE`. Kad odbrojavanje zakazanog poziva istekne, liste se ponovo čitaju. Na dnu su logotipi partnera i općina, iste dvije slike kao u starom sistemu (`client/src/assets/calls/`).
- **Forma poziva** se provjerava istom shemom kao server. Nepotpun datum (npr. dan bez godine) forma ne šalje, nego ga označi kao grešku (`useApiForm` pregleda polja datuma prije slanja); polja para „početak i kraj“ jedno drugom ograničavaju izbor datuma. Ako server javi da banka više nije u ponudi ili da poziva više nema, ponuda banaka odnosno lista se čita ponovo (`client/src/app/queryClient.ts`).
- **Pretraga banaka na stranici poziva** radi u browseru, jer su sve banke poziva već učitane; kao pretraga u listama ne razlikuje velika slova ni kvačice (`shared/text/foldText.ts`).
- **Zajednički dijelovi nastali uz pozive:** slanje slike (`client/src/modules/images/`), okvir liste sa stanjima i stranicama (`components/list/ListFrame.tsx`; koristi ga i `ListView`), sekcija forme (`components/ui/PanelSection.tsx`), meni dijeljenja (`public-pages/content/ShareMenu.tsx`) i `PageEditor` koji prima shemu stranice.
- **Uraditi kasnije:** uvod iznad banaka na plavom pozivu je prenesen doslovno i upućuje na „Upravljačka zona“, „Moje aplikacije“ i „Kampus“ (u starom sistemu tab Upravljačke zone koji otvara vanjsku stranicu Kampusa) te na njenu sekciju „Preduzetnici“. Nova aplikacija Upravljačku zonu još nema; kad se prenese, provjeriti da put iz teksta postoji ili tekst uskladiti (`client/src/i18n/locales/bs/callPage.ts`, `banks.lead.blue`).
- **Još nema:** prijava na poziv (dugme po banci), crowdfunding stranica poziva i zabrana brisanja poziva koji ima prijave; dolaze sa svojim modulima.

### Članci i kategorije

Kod je u `server/modules/articles/` i `client/src/modules/articles/` (`admin/`, `page/`), a blok u `public-pages/blocks/ArticlesBlock.tsx`. Pravila unosa su u `shared/validation/article.schema.ts`; stari sistem je pregledan na commitu `210f4a827`.

- **Ekrani „Članci“** (`/clanci`) i **„Kategorije članaka“** (`/clanci-kategorije`) u modulu „Sadržaj“ imaju svaki svoje akcije `pregled`, `uredi` i `obrisi`. Dodjeljuje ih system admin; sam ove ekrane nema. Članci nemaju opseg banke.
- **Status** (nacrt, objavljeno, arhivirano) je isti za članak i kategoriju i bira se ručno. Posjetilac vidi samo objavljeno. U bloku se članak vidi kad je objavljen i on i bar jedna njegova kategorija; njegova stranica od kategorija ne zavisi.
- **Adresa** novog zapisa prati naslov dok je osoba sama ne promijeni (`useFollowingSlug`), a upisani razmaci, kvačice i velika slova se pretvaraju kad osoba napusti polje (`components/form/tidySlug.ts`). Kasnija promjena naslova adresu ne mijenja.
- **Stranica članka** (`/nasi-rezultati/:slug`) je stranica od blokova i uređuje se na istoj adresi, s akcijom `clanci.uredi` (ne `javne-stranice.uredi`). Ko ima `clanci.pregled` vidi i neobjavljen članak, s napomenom o statusu; ostali dobijaju „Stranica ne postoji“. Bez vidljivih blokova prikazuju se naslov i kratki opis iz forme. „Podijeli“ postoji samo na objavljenom članku.
- **Podaci i tekst** imaju odvojene verzije (`articles.version`, `article_pages.version`), pa izmjena naslova ne odbija čuvanje teksta. Tekst je vezan za ID članka i promjena adrese ga ne dira.
- **Blok „Kategorije i članci“** prikazuje sve objavljene kategorije; prva je izabrana. Članci izabrane kategorije se čitaju po `PUBLIC_ARTICLES_PAGE_SIZE`, od najstarijeg. U bloku se uređuju naslov i dvije boje.
- **Zaglavlje za pretraživače i dijeljenje** (`articleHead.service.ts`): SEO podaci sa stranice članka, a gdje su prazni, naslov, kratki opis i fotografija; `og:type` je `article`. Neobjavljen ili nepostojeći članak dobija `noindex`.
- **Zajednički dijelovi nastali uz članke:** `readSavedPage` (čita sačuvan sadržaj javnih stranica, poziva i članaka) i `EMPTY_BLOCK_PAGE`.
- **Još nema:** blok „Forma“ u tekstu članka; dolazi s formama.

### Kvizovi

Kod je u `server/modules/quizzes/` i `client/src/modules/quizzes/` (`admin/`, `page/`, `results/`); pravila unosa su u `shared/validation/quiz.schema.ts`, a stari sistem je pregledan na commitu `210f4a827`. Razlike prema starom su u `docs/plan/11-kviz.md`, dio 5.

- **Ekran „Kvizovi“** (`/kvizovi`) ima akcije `kvizovi.pregled`, `.uredi`, `.objavi` i `.obrisi`; **„Rezultati kvizova“** (`/rezultati-kvizova`) ima `rezultati-kvizova.pregled` i `.izvezi` (Excel i PDF). Odvojeni su jer rezultati nose lične podatke. Javna stranica je `/kviz/:slug`, ista adresa kao u starom sistemu.
- **Tipovi:** kviz za izbor asistenata i asistentica traži prijavu na račun i izbor banke, i ne može se otvoriti posjetiocima. Narandžasti i plavi se razlikuju samo nazivom.
- **Status:** nacrt → objavljen → arhiviran, a arhiviran se može vratiti u oba (`QUIZ_NEXT_STATUSES`). Mijenja se iz pregleda kviza. Za objavu je obavezna adresa, a kod izbora asistenata i bar jedna aktivna banka; isto važi dok je objavljen.
- **Čuvanje:** kviz sa sekcijama, pitanjima, odgovorima i rezultatima ide u jednom zahtjevu, uz `version` i 409. Pitanje se uređuje u svom prozoru, a u bazu ide tek kad se sačuva cijeli kviz. Banke imaju svoj prozor i istu verziju.
- **Bodovanje** je čista funkcija (`shared/quiz/quizScore.ts`): zbir bodova izabranih odgovora, ali 0 ako osoba izabere dva ili više Firewall odgovora s 0 bodova ili četvrti odgovor u Big Five pitanju. Rezultat je onaj u čiji raspon zbir pada. „Bodovanje“ na pitanju utiče samo na to da li se bodovi prikazuju. Osobi se ne kaže da je eliminisana.
- **Popunjavanje** (`publicQuiz.service.ts`): server provjerava verziju kviza, prijavu ili email, banku, da odgovori pripadaju kvizu i da su vidljivi i da su odgovorena sva pitanja s ponuđenim odgovorima. Da li email posjetioca ima račun, provjerava tek kad su odgovori ispravni. Slobodan tekst nije obavezan. Ponovno popunjavanje je dozvoljeno i svako je novi pokušaj.
- **Zaključavanje:** predaja drži red kviza s `FOR SHARE`, pa predaje različitih osoba idu istovremeno, a izmjena, promjena statusa i brisanje (`FOR NO KEY UPDATE`) čekaju da se upišu. Predaje iste osobe idu jedna po jedna (`pg_advisory_xact_lock` po kvizu i osobi), zbog broja pokušaja.
- **Kviz izmijenjen tokom popunjavanja:** klijent učita novi, zadrži odgovore koji i dalje postoje i vrati osobu na prvu sekciju kojoj nešto nedostaje. Isto važi kad se izabrana banka više ne nudi; tada se bira druga.
- **Prijava, odjava ili istek sesije** ne brišu odgovore: stoje u `QuizFill`, iznad koraka, a osoba ponovo prolazi samo prijavu, banku ili email. Dok je na prijavi, registraciji ili dopuni podataka, odgovori su u memoriji stranice (`quizDraft.ts`); osvježavanje stranice ih briše. Poslije svake greške slanja ponovo se čita ko je prijavljen.
- **Stare predaje se ne mijenjaju:** tekst pitanja, tekst odgovora i bodovi se prepisuju u predaju. Naziv i tip rezultata se čitaju iz kviza. Kviz s predajama se ne briše, ni pitanje, odgovor ili rezultat koji su u predajama; forma im ne nudi brisanje.
- **Blok „Kviz“** (`public-pages/blocks/QuizBlock.tsx`) čuva adresu i naziv izabranog kviza, a prikazuje isto što i javna stranica (`QuizFill`). U uređivanju se ne može popunjavati. Kviz koji više nije objavljen na stranici daje poruku da trenutno nije dostupan, pa promjena adrese kviza traži i novi izbor u bloku.
- **Excel** (`exceljs`) se piše u odgovor po dijelovima, bez cijelog fajla u memoriji: list „Rezultati“ i list „Analitika“. Kolona s bankom, u Excelu i na ekranu, postoji kad je bar jedna osoba u tom kvizu birala banku, bez obzira na sadašnji tip kviza. Tekst koji počinje znakom `=`, `+`, `-` ili `@` ostaje tekst.
- **PDF** (`server/pdf/responsePdf.ts`, `pdfkit`) prima naslov, podatke i parove pitanje–odgovor. Font Inter (`@expo-google-fonts/inter`) se ugrađuje jer ugrađeni PDF fontovi nemaju č, ć, š, ž ni đ.
- **Još nema:** ekran s prijavama za asistente i odlukom Prihvati ili Odbij (`docs/plan/11-kviz.md`, dio 7). Predaja već čuva osobu, banku, rezultat i vrijeme.

### Uređivanje javnih stranica

Ekrani „Javne stranice“ (`/javne-stranice`) i „Pravne stranice“ (`/pravne-stranice`) u modulu „Sadržaj“ su spiskovi stranica sa zadnjom izmjenom; olovka otvara stranicu u novom tabu. Svaki ima samo akciju uređivanja, jer stranice čita svako. Kojem ekranu stranica pripada, a time i ko je uređuje, piše u `shared/access/publicPageAccess.ts`. Svaka stranica, i landing na `/`, uređuje se na svojoj javnoj adresi: osoba s pravom tamo dolje desno vidi žuto dugme „Uredi stranicu“ oko kojeg se širi prsten (`EditPageButton`), a u uređivanju na istom mjestu „SEO podaci“, „Odustani“ i „Sačuvaj“ (`EditorBar`). Ostali vide samo stranicu. Kod je u `client/src/modules/public-pages/`.

- **Sadržaj** je jedan JSON po stranici, čiji oblik propisuje `PAGE_CONTENT_SCHEMA` (`shared/validation/pageContent.schema.ts`); istu shemu koriste server i editor. Novo polje mora imati `.default(…)`, jer se shemom čita i ranije sačuvan sadržaj. Sadržaj koji shemi ne odgovara posjetilac ne vidi (dobija početni tekst), a uređivanje se odbija da ga ne bi prepisalo.
- **Blokovi** (`shared/validation/pageBlock.schema.ts`) su `{ id, type, isHidden, spacing, data }` u poljima `blocks`: naslov, podnaslov, tekst, slika, video, YouTube, dugme, kartice, statistike, timeline, FAQ, uslovi, testimonial, banner, kategorije i članci, kviz te layout (kolone). U koloni ne može biti novih kolona. Sakrivene blokove server posjetiocu ne šalje.
- **Uređivanje bloka:** na stranici stoji pregled bloka s trakom (gore, dolje, sakrij, uredi, obriši), a olovka otvara prozor s poljima i izgledom (`BlockDialog`). „Primijeni“ upisuje blok u stranicu, a stranicu čuva tek „Sačuvaj“. Novi blok nije na stranici dok se ne primijeni.
- **Formatiran tekst** uređuje Tiptap, a čuva se kao stablo (`richText.schema.ts`), nikad kao HTML. Prolazi samo ono što shema nabraja: podebljano, kurziv, podvučeno, precrtano, link, boja i veličina slova, podnaslov, liste do tri nivoa i poravnanje pasusa. Prikaz crta `RichTextView`; editor se učitava tek u uređivanju.
- **Linkovi:** adresa u aplikaciji (`/…`), `https://`, `http://`, `mailto:` i `tel:`; dugme smije voditi i na vidljiv blok iste stranice (`#id`).
- **Slike:** JPG, PNG ili WebP do 10 MB. Server ih po sadržaju provjeri i ponovo kodira u WebP do 1920 px, čime nestaju skriveni podaci (npr. lokacija). U sadržaju stoji id, ne adresa, pa promjena skladišta mijenja samo `server/storage/fileStorage.ts`. Slika koja se učita, a stranica se ne sačuva, ostaje u skladištu; čišćenje ne postoji.
- **Boje** se biraju slobodno, kao u starom editoru: ponuđene su u `contentColors.const.ts`, a server prima samo oblik `#rrggbb`. Čitljivost izabranih boja se ne provjerava. Ikona je ključ iz `CONTENT_ICON` (62, iz `lucide-react`) ili emoji.
- **YouTube video s uključenim „Pusti sam“** kreće bez zvuka kad uđe u vidljivi dio ekrana, a staje kad izađe; svira samo jedan (`useYoutubeAutoplay.ts`, kao u starom). Osobi koja je na uređaju tražila manje pokreta ne kreće sam.
- **Početni sadržaj landinga** (tekst, fotografija i dva YouTube videa) prenesen je sa stare stranice `/ob` 24.12.2026. Fotografija je dio aplikacije (`BUILT_IN_IMAGE`, `client/src/assets/landing/`), pa se vidi i prije prvog čuvanja i nije u bucketu ni u tabeli `images`; u editoru se mijenja kao i svaka druga. Fajl i njegov id se ne brišu dok ih neka sačuvana stranica koristi.
- **Početni tekst** landinga je u katalogu `publicPages.landing`, a pravnih stranica u `legal`, po ključu stranice (`legalToBlocks` pretvara uslove i privatnost u blokove; „Sigurnost plaćanja“ je napisana kao blokovi jer ima i kartice). Važi dok se stranica prvi put ne sačuva.
- **„Naši rezultati“** (`/nasi-rezultati`) je stranica samo od blokova na ekranu „Javne stranice“ i uređuje se na svojoj javnoj adresi (`results/ResultsPage.tsx`). Nema početni sadržaj: dok nema nijedan vidljiv blok, piše „Stranica u izradi.“. Dugme „Podijeli“ (`content/SharePageButton.tsx`) vodi na Facebook, LinkedIn i X ili kopira link; u uređivanju se ne prikazuje. Članci se prikazuju kroz blok „Kategorije i članci“ (odjeljak „Članci i kategorije“).
- **Logotipi banke i kartica** na stranici „Sigurnost plaćanja“ su fiksni dio (`BankLogos`, `inset` u `BlockZone`): ne uređuju se, stoje ispod bloka „Sigurnost online plaćanja“, a ako se taj blok obriše ili sakrije, i tokom uređivanja, ispod svih blokova.
- **Prethodna verzija** se ne čuva; prepisan sadržaj se ne može vratiti.
- **`Editable…` komponente** crtaju sadržaj, a unutar `PageEditor` polje na istom mjestu. Prazan neobavezan tekst se posjetiocu ne prikazuje.
- **Nesačuvane izmjene:** link u aplikaciji i „Nazad“ prvo pitaju, a zatvaranje taba pita browser. „Sačuvaj“ čeka dok se slika šalje.
- **Dvije osobe istovremeno:** `PUT` nosi verziju od koje je uređivanje krenulo. Ako je neko drugi u međuvremenu sačuvao, server vraća 409, a osobi ostaje njen tekst na ekranu.

Nova stranica: ključ u `PUBLIC_PAGE` (i migracija za `page_contents_page_key_check`), ekran u `PAGE_SCREEN`, shema u `PAGE_CONTENT_SCHEMA`, početni tekst u katalogu, javna adresa u `PUBLIC_PAGE_PATH`, naziv u `PUBLIC_PAGE_TEXTS`, komponenta od `Editable…` dijelova i `BlockZone` unutar `EditablePage`. Nova vrsta bloka: `BLOCK_TYPE`, shema, prikaz u `BLOCK_VIEW`, početni podaci u `createBlock`, postavke u `BlockSettings` i nazivi u katalogu; tsc javlja šta nedostaje. Sadržaj se čuva samo na jednom jeziku.

### SEO javnih stranica

Ikonu, naslov, opis, `canonical`, `og:` oznake i pravilo za pretraživače upisuje server u `index.html` prije slanja, svakom posjetiocu isto (`server/http/clientPage.ts`, `server/modules/public-pages/head/`). Društvene mreže ne pokreću JavaScript, pa ih klijent ne može dopisati. Build zato šablon stranice stavlja u `dist/index.html`, izvan javnih fajlova.

- **Uređivanje:** dugme „SEO podaci“ uz „Sačuvaj“, s istim pravom kao stranica. Podaci su polje `seo` u sadržaju stranice (`shared/validation/pageSeo.schema.ts`) i čuvaju se s njom. Nijedno polje nije obavezno.
- **Prazna polja:** naslov je prvi vidljivi blok „Naslov“, pa naziv stranice; landing nosi naziv platforme, a opis mu je podnaslov. Ostale stranice bez opisa nemaju oznaku opisa. Podaci za društvene mreže preuzimaju one za pretraživače, a bez slike se prikazuje znak platforme.
- **Pretraživači:** javne stranice se smiju upisati samo kad je `ALLOW_SEARCH_INDEXING=true` u `.env`. Bez toga, i uvijek za ostale adrese, stoji `noindex, nofollow`. Na pravom serveru se mora uključiti, a na testnom ostaje prazno.
- **Adrese** u oznakama se prave od `APP_ORIGIN`.
- Landing nosi i podatke o organizaciji i sajtu (JSON-LD).
- Kad baza ne odgovara, stranica se šalje s početnim naslovom i opisom.
- Naslov kartice browsera klijent računa istom funkcijom (`shared/pages/pageTitle.ts`). `canonical` se briše pri prelasku na drugi ekran (`useServerCanonical`).

### Kolačići i analitika

Kod je u `client/src/modules/cookie-consent/`. Obavještenje se otvara svakome ko još nije birao, i bez prijave. Izbor se kasnije mijenja dugmetom s ikonom kolačića u uglu ili dugmetom „Postavke kolačića“ u Politici privatnosti. Na uskom ekranu dugme u uglu i „Šta čeka mene“ nestanu dok je na stranici forma ili prekidač (`Switch`), da ih ne prekriju (`FLOATING_BUTTON_STYLE`).

- **Izbor** stoji 180 dana u kolačiću `mozaik_consent` na uređaju; u bazu se ne upisuje. Povećanje `CONSENT_VERSION` poništava sve izbore i ponovo otvara obavještenje.
- **Google Tag Manager** se učitava tek kad osoba dozvoli analitičke ili marketinške kolačiće. Vanjski alati dolaze samo kroz njega. ID je u `APP_GTM_ID`, a server ga upisuje u `<head>` (`server/http/clientPage.ts`).
- **Alati** u kontejneru starog sistema (pregledan 24.12.2026): Google Analytics i Meta piksel; Clarityja nema. Obavještenje i početni tekst Politike privatnosti navode samo ta dva alata, pa se od starog teksta razlikuju. Meta piksel tamo nema uslov za saglasnost, pa ga bez marketinške aplikacija blokira (`gtm.blocklist`).
- **Događaji:** `cookie_consent_update` (izbor), `page_view` (otvorena stranica) i `user_identified` (ID prijavljene osobe), s istim imenima kao u starom sistemu.
- **Potvrda domena za Metu** (`facebook-domain-verification`) stoji u `client/index.html`, s istom vrijednošću kao u starom sistemu.
- **Nova lozinka** (`/nova-lozinka`): link iz emaila nosi token, pa se na toj adresi Tag Manager ne učitava i ona mu se ne javlja. Token se odmah sklanja iz adrese u stanje historije browsera (`NewPasswordRoute`), pa ga nema u adresi ni kad se osoba vrati dugmetom Nazad.
- **Promjena izbora** briše kolačiće nedozvoljenih alata (`TOOL_COOKIE_PREFIXES`). Ako je Tag Manager već učitan, stranica se osvježi, jer se učitani alati ne mogu ugasiti. Izbor odmah važi i u ostalim otvorenim tabovima.
- **Novi alat u Tag Manageru** radi u produkciji tek kad se njegove adrese dodaju u CSP (`server/http/securityHeaders.ts`). Oznake s vlastitim HTML-om ili JavaScriptom CSP odbija.

### Pomoć i poruke podršci

Stranica „Pomoć“ (`/pomoc`) je javna; link je u meniju računa. Ima teme s čestim pitanjima i obrazac „Kontaktiraj nas“, a izabrani dio je u adresi iza `#` (`/pomoc#kontakt` otvara obrazac). Kod je u `client/src/modules/help/` i `server/modules/support/`.

- **Pitanja** su u katalogu `help`, a koje pitanje pripada kojoj temi piše u `HELP_TOPIC_ARTICLES` (`help.const.ts`). Odgovor opisuje ono što aplikacija stvarno radi, pa pitanje ulazi tek s modulom o kojem govori. Tekst se ne uređuje u aplikaciji.
- **Poruka** ide na `POST /api/support-tickets` kao forma s fajlovima, koju čita `server/http/multipartForm.ts` (ugrađeni parser Nodea, cijela forma u memoriji, najviše 16 MB). Šalje je i posjetilac. Prijavljenoj osobi server upisuje email računa i njen id; email iz forme važi samo za posjetioca. Osoba čija je prijava istekla šalje kao posjetilac.
- **Polja:** email, kategorija (bez izbora: Općenito), naslov od 5 do 200 i poruka od 10 do 5000 znakova. Shema je `shared/validation/support.schema.ts`, granice u `shared/constants/support.const.ts`.
- **Slike:** najviše 3, JPG, PNG ili WebP, do 5 MB svaka. Server ih provjeri po sadržaju i ponovo kodira u WebP do 2560 px. U skladištu stoje pod ključem `support-<id>`, pa ih javna ruta za slike ne može vratiti; čita ih samo ruta ekrana „Podrška“. Ako upis poruke ne uspije, već sačuvane slike se brišu.
- **Skriveno polje** (`SUPPORT_FORM_FIELD.HONEYPOT`): kad je popunjeno, poruka se ne upisuje, a odgovor je isti kao za uspjeh.
- **Tabele:** `support_tickets` i `support_ticket_attachments`. Ono što je osoba poslala se poslije slanja ne mijenja.
- **Email se ne šalje** ni pošiljaocu ni timu podrške; poruke se čitaju na ekranu „Podrška“.

### Podrška

Ekran „Podrška“ (`/podrska`, modul Administracija) je rad na porukama iz obrasca „Kontaktiraj nas“. Ekran i svaka radnja su dodjeljive akcije (`podrska.*`), pa ga system admin nema. Kod je u `client/src/modules/support/` i `server/modules/support/` (fajlovi `tickets.*`, `ticketChange.*`, `ticketEvent.ts`, `assignees.repository.ts`).

- **Lista:** najnovije prvo, otvara se s filterom „Otvoren“. Pretraga gleda naslov, email, tekst poruke i ime pošiljaoca, a `#12` ili `12` nalazi i tiket s tim brojem. Filteri: status, kategorija, prioritet, dodijeljeno (meni, nedodijeljeni ili osoba) i datum prijema od–do.
- **Brojevi iznad liste** (otvoreni, dodijeljeni meni, nedodijeljeni, riješeni) ne zavise od filtera.
- **Tiket:** pošiljalac, email za odgovor s „Kopiraj“ i „Odgovori“ (otvara email program; aplikacija odgovor ne šalje), poruka, slike, interne napomene i historija. Napomene i historiju vidi svako ko ima ekran.
- **Radnje**, svaka sa svojom akcijom: označi kao riješen ili otvori ponovo, prioritet, dodjela osobi ili uklanjanje dodjele, „Preuzmi tiket“ (dodjela sebi), izmjena napomena. Klijent prikazuje samo radnje koje osoba ima, a server svaku provjerava na ruti.
- **Kome se tiket može dodijeliti:** osobi s aktivnim računom i potvrđenim emailom koja ima bar jednu akciju ekrana, iz paketa ili pojedinačno (`holdsAnyAction` u `server/modules/access/access.repository.ts`). Inače 400 `SUPPORT_ASSIGNEE_UNAVAILABLE`.
- **Brisanje računa** osobe skida njenu dodjelu sa svih tiketa i to upisuje u historiju tiketa; suspenzija i deaktivacija dodjelu ne diraju.
- **Historija:** svaka izmjena zaključa tiket i u istoj transakciji upiše red u `support_ticket_events`; izmjena koja ništa ne mijenja ne ostavlja red. „Riješeno“ i „dodijeljeno“ (kada i ko) čitaju se iz zadnjeg događaja te vrste, pa za to nema posebnih kolona.
- **Napomene i verzija:** tiket nosi `notes_version`. Klijent uz tekst šalje verziju od koje je forma krenula; ako je u međuvremenu porasla, server vraća 409 i ništa ne upisuje, pa jedna osoba ne može nesvjesno prepisati tekst druge. Forma preuzima tuđi novi tekst samo dok osoba nije počela pisati, a prozor s nesačuvanim napomenama pita prije zatvaranja.
- **Podaci osoba:** uz pošiljaoca i dodijeljenu osobu idu samo id, ime i prezime; email računa se ne daje (adresa za odgovor je na tiketu).
- **Slike** se daju samo uz tiket kojem pripadaju, sa `Cache-Control: no-store` kao i svi API odgovori.
- **Emailovi podrške** (novi tiket, dodjela, promjena statusa) još se ne šalju; dolaze s notifikacijskim centrom.

### Sigurnost

Četiri ekrana u podmeniju Administracija → Sigurnost, samo za system admina. Kod je u `client/src/modules/security/` i `server/modules/security/`, a pravila za adrese i opsege u `shared/security/ipRange.ts` (ista na serveru i u formi).

- **Logovi** (`/sigurnost-logovi`): registracije, prijave i odjave iz `activity_log`. Otvara se sa zadnjih 30 dana.
- **Događaji** (`/sigurnost-dogadjaji`): Upozorenja (označavaju se kao pregledana), Pokušaji i Izmjene. Izmjene u Sigurnosti bilježe ko je šta promijenio.
- **Zemlje i domeni** (`/sigurnost-zemlje-domeni`): dozvoljene zemlje, odbijeni pristupi po zemlji i domeni s kojih se ne može registrovati. Bosna i Hercegovina i zemlja iz koje je osoba prijavljena se ne mogu ukloniti. Blokada domena ne dira postojeće račune.
- **Pristup** (`/sigurnost-pristup`): blokirane adrese, sumnjive adrese i izuzeci. Vlastita adresa se ne može blokirati, a izuzetak koji osobu jedini pušta u aplikaciju ne može se ukloniti ni suziti (`SECURITY_EXCEPTION_OWN_ACCESS`). Najširi opseg je /8 za IPv4 i /16 za IPv6.

**Kako se zahtjev odbija** (`accessRules.service.ts`), ovim redom: izuzetak uvijek prolazi; blokirana adresa se odbija; adresa iz nedozvoljene zemlje se odbija. Adresa čija zemlja nije poznata i interna adresa se ne odbijaju po zemlji. API vraća 403 `SECURITY_ADDRESS_REJECTED` ili `SECURITY_COUNTRY_REJECTED`, a stranica kratku poruku. Odbijanje se zapisuje najviše jednom u minuti po adresi i najviše 300 puta u minuti ukupno, pa je broj odbijenih zahtjeva približan.

- **Keš:** pravila se čitaju iz baze najviše jednom u minuti. Izmjena važi odmah na instanci na kojoj je napravljena, a na drugima za najviše minut. Kad baza ne radi, važe zadnja poznata pravila.
- **Automatska blokada:** 20 neuspjelih prijava ili registracija s blokiranog domena u 15 minuta blokira adresu na 1 sat (`IP_AUTO_BLOCK`). Izuzete i interne adrese se ne blokiraju. IPv6 se broji i blokira po mreži /64.
- **Zemlja adrese** dolazi iz paketa `geoip-country` (baza GeoLite2 firme MaxMind), bez poziva vanjskom servisu. Podaci se osvježavaju nadogradnjom paketa.
- **Iza proxyja** `TRUSTED_PROXY_HOPS` mora biti tačan. Inače svi posjetioci imaju adresu proxyja, pa blokada jedne osobe pogađa sve.
- **Ako system admin ostane bez pristupa** (npr. putuje u nedozvoljenu zemlju), u bazi se doda red u `allowed_countries` ili `ip_exceptions`; važi za najviše minut.

**Razlike od starog:** događaji nemaju ozbiljnost; izmjena ima jednu vrstu događaja; IPv6 se vodi po /64; neuspjela registracija zbog neispravnih podataka se ne bilježi.

## 8. Ograničenje pokušaja

Granice su u `shared/constants/rateLimit.const.ts`, a brojači u bazi, pa važe i poslije restarta i s više instanci.

| Radnja | Granica |
|---|---|
| Prijava, neuspjela | 30 po IP-u, 10 po IP-u i emailu, 100 po emailu; sve u 15 min |
| Registracija | 10 u 15 min po IP-u |
| Potvrda koda, neuspjela | 30 po IP-u, 5 po IP-u i emailu; u 15 min |
| Novi kod za potvrdu | 10 u 15 min po IP-u; po emailu 1 u minuti, 3 u 15 min i 10 u 24 sata |
| Zaboravljena lozinka | 10 u 15 min po IP-u; po osobi 1 kod u minuti i 5 na sat |
| Postavljanje nove lozinke | 30 u 15 min po IP-u |
| Provjera linka za novu lozinku | 30 u 15 min po IP-u, odvojeno od postavljanja lozinke |
| Poruka podršci | 5 u 15 min: prijavljenoj osobi po računu, posjetiocu po IP-u |
| Predaja kviza | 60 u 10 min: prijavljenoj osobi po računu, posjetiocu po IP-u |
| Provjera emaila na kvizu | 10 u minuti po IP-u |
| Provjera emaila i predaja kviza posjetioca, zajedno | 300 na sat po IP-u (oko 150 popunjavanja, jer svako troši dva pokušaja) |
| Potvrda lozinkom u Postavkama (promjena lozinke, deaktivacija), neuspjela | 10 u 15 min po osobi |

- Pokušaj se broji prije provjere; kod poruke podršci i prije čitanja forme, pa se broji i poruka koja ne prođe provjeru. Gdje se broje samo neuspjeli (prijava, potvrda koda, potvrda lozinkom), poslije uspjeha se vraća. Zato ni istovremeni zahtjevi ne prelaze granicu.
- Kad jedna granica zaustavi pokušaj, šire ga ne broje. Osoba koja griješi ne zaključava prijavu drugima iza istog IP-a.
- Ključ brojača nosi heš IP-a ili emaila. IPv6 se broji po mreži /64.
- Prekoračenje vraća 429. Granica po osobi kod zaboravljene lozinke se ne javlja: odgovor je isti, a email se ne šalje.

**Poznato ograničenje:** ko zna tuđi email može dok napada potrošiti granice i ometati prijavu ili reset te osobe. Pristup računu time ne dobija.

## 9. Emailovi

`notify(akcija, { recipient, values })` je jedini ulaz (`server/notifications/notify.ts`). Akcije su `account_verification` i `password_reset_requested`, s istim ključevima kao u starom sistemu (`shared/constants/notification.const.ts`).

1. Učita tekst šablona iz baze. Ako šablona nema, uzme početni tekst iz koda (`server/notifications/templates/`), pa email o računu ide i tada.
2. Upiše red u `notification_emails` s maskiranim kodom, pa pošalje pravi email.
3. U isti red upiše ishod. Red koji ostane `sending` duže od 10 minuta (pad servera) satni posao prebaci u `failed`.

- Start servera dodaje šablone koji nedostaju; one koje niko nije mijenjao osvježava `db:migrate`. U bazi je samo `bs`; `en` je u kodu.
- Početni tekst je prepisan iz starog sistema; odstupanja su u `docs/plan/03-faza-2-obavijesti.md`, dio 1a. Okvir emaila (zaglavlje i podnožje) je u `server/notifications/email/emailLayout.ts`.
- Ekrani „Šabloni obavijesti“ i „Dnevnik slanja“ (`client/src/modules/notifications/`) su modul „Notifikacijski centar“. Dodjeljuje ih system admin, kroz paket ili pojedinačno; sam ih nema. Email se prikazuje u `iframe` bez skripti.
- Tekst šablona mora sadržavati kod, naslov ga ne smije sadržavati, a dozvoljene su samo varijable te akcije (`shared/validation/notification.schema.ts`, ista shema na serveru i u formi). Server iz teksta briše skripte, slike i sve što nije u `TEMPLATE_HTML_TAGS` i `TEMPLATE_HTML_ATTRIBUTES`. Link mora biti puna adresa (`emailLinkSchema`), a varijabla smije stajati samo u tekstu, ne u linku.
- Ime platforme je u šablonima varijabla `{{platformName}}`: slanje upisuje `APP_SENDER_NAME`, pa promjena (uz ponovni start servera) važi i za uređene šablone.
- „Vrati početni tekst“ samo popuni formu; upisuje se tek na „Sačuvaj“.
- Slanje ide u pozadini i ne ponavlja se; osoba traži novi kod.
- Ime i prezime se pišu samo ako je email potvrđen, da neko kroz polje za ime ne bi poslao svoju poruku na tuđi email.
- Bez `BREVO_API_KEY` (samo u razvoju) email ide u konzolu, a u dnevniku piše `sent` bez oznake iz Breva.

## 10. Čišćenje zapisa

Pri startu i zatim svaki sat (`server/jobs/`). Briše u serijama od 1000 redova, a zaključavanje u bazi osigurava da istovremeno briše samo jedna instanca.

| Šta | Kada |
|---|---|
| sesije, kodovi, brojači | kad isteknu |
| `activity_log` | poslije 90 dana |
| `security_events` | poslije 365 dana |
| `notification_emails` | poslije 183 dana |

## 11. Seed

`npm run db:seed` upisuje akcije i paket „Korisnička zona“, 149 blokiranih domena, 35 dozvoljenih zemalja (samo u praznu tabelu; to radi i `db:migrate`) i pravi račun s oznakom system admina, ali samo ako system admina još nema. Ponovno pokretanje ništa ne duplira, ne mijenja lozinku admina i ne vraća domen koji je uklonjen. Ako email admina pripada nepotvrđenom računu, seed staje s greškom.

## 12. Lokalizacija

Koristi se `react-i18next`. Katalozi su u `client/src/i18n/locales/bs/` i `en/`; `bs` je izvor, a `en` mora imati iste ključeve, inače `tsc` pada. Jezici i zadani jezik su u `shared/constants/locale.const.ts`. Prebacivanja jezika u aplikaciji nema.

Brojevi u porukama dolaze iz konstanti, kroz `client/src/i18n/interpolationDefaults.ts`.
