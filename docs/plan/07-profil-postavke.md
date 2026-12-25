# Moj profil i Postavke

Stari kod pregledan 23.12.2026 na `5c416e3e0` (`origin/development` nema novijih izmjena ovih fajlova).

## 1. Šta postoji u starom sistemu

| Dio | Šta radi | Stari kod |
|---|---|---|
| Profil (`/profile/:slug`) | slika (dodaj do 10 MB, ukloni uz potvrdu), ime, email (samo vlastiti), godina rođenja, spol, grad, interesovanja; kartica „Sistemska rola i permisije“ i prekidači obavijesti (vlastiti profil ili admin). Profil po linku vidi svako; suspendovan samo admin | `client/src/pages/profile/`, `server/routes/profile.routes.ts`, `server/services/profile.service.ts` |
| Postavke → Profil | ime i prezime (obavezno), email (zaključan), telefon, grad, država (6 ponuđenih), godina rođenja (obavezna), spol, interesovanja (10 ponuđenih) | `client/src/pages/Settings/ProfileTab.tsx`, `server/user-settings-routes.ts` (`PATCH /profile`) |
| Postavke → Sigurnost | datum zadnje izmjene lozinke; promjena lozinke (trenutna, nova, potvrda); ostale prijave se gase, ova ostaje | `SecurityTab.tsx`, `POST /change-password` |
| Postavke → Privatnost i podaci | tekst o pravima i linkovi na Politiku privatnosti i Uslove korištenja | `PrivacyTab.tsx` |
| Postavke → Nalog | deaktivacija (račun postaje suspendovan, sve prijave se gase, vraća ga podrška) i brisanje (anonimizacija); oboje traži lozinku | `AccountTab.tsx`, `POST /deactivate`, `DELETE /account` |

Poslije izmjene profila stari sistem osvježava kontakt u Brevu.

## 2. Dvije faze

Faza 1 ne traži migraciju, pa ide uporedo s obavijestima 2a. Faza 2 dodaje kolone i dira dnevnik slanja, pa čeka da se 2a spoji.

| | Faza 1 (sada) | Faza 2 |
|---|---|---|
| Moj profil | inicijali, ime, email, datum rođenja, spol, grad, „Uredi profil“ | slika profila |
| Postavke → Profil | ime, prezime, telefon, grad, datum rođenja, spol; email zaključan | interesovanja i država (odluka 1) |
| Postavke → Sigurnost | promjena lozinke | datum zadnje izmjene lozinke; zapis promjene u aktivnosti |
| Postavke → Privatnost i podaci | tekst i linkovi | |
| Postavke → Račun | deaktivacija uz lozinku | brisanje računa |

**Prekidači obavijesti** (in-app i email) su na „Moj profil“, kao u starom sistemu, urađeni 25.12.2026 na zahtjev vlasnice, prije dijela 2b. Počinju djelovati s prvom obavijesti iz 2b (`03-faza-2-obavijesti.md`, korak 6); emailovi o računu stižu uvijek. U starom ih je na tuđem profilu mijenjao i admin; tuđih profila u novom nema, pa svako mijenja samo svoje.

## 3. Šta se mijenja u odnosu na staro

- **Telefon, grad i spol su obavezni**, jer su obavezni u registraciji i u bazi (`user_profiles`). U starom su u Postavkama bili neobavezni.
- **Datum rođenja** je cijeli datum, s istom granicom godina kao registracija.
- **Pripadnost grupama** se ne mijenja u Postavkama, kao ni u starom.
- **System admin** nema lične podatke (seed ih ne upisuje), pa mijenja samo ime i prezime, a na profilu vidi ime i email.
- **System admin ne može deaktivirati svoj račun**: jedini je i baza to odbija.
- **Deaktiviran račun vraća system admin** na ekranu Korisnici („Aktiviraj“). U historiji pristupa piše da je osoba sama suspendovala račun.
- **Promjena lozinke je forma na kartici**, ne prozor.
- **Pogrešna lozinka se broji**: najviše 10 pokušaja u 15 minuta po osobi (nova granica), za promjenu lozinke i deaktivaciju zajedno.

## 4. Prava

Stranice i rute su za svaku prijavljenu osobu i rade samo nad njenim računom (`authenticatedRoute`, kao `/api/auth/me`). Nema akcije u katalogu, jer se nema šta dodijeliti. ID osobe se uzima iz sesije, nikad iz zahtjeva.

## 5. API

| Ruta | Radi |
|---|---|
| `GET /api/account/profile` | ime, prezime, email i lični podaci (`personal`, `null` za račun bez njih) |
| `PUT /api/account/profile` | upisuje ime, prezime i lične podatke; poslije toga osvježava Brevo kontakt |
| `GET /api/account/notification-preferences` | in-app i email obavijesti: uključene ili isključene |
| `PUT /api/account/notification-preferences` | upisuje oba izbora |
| `POST /api/account/password/change` | provjeri trenutnu lozinku, upiše novu, ugasi ostale sesije i kodove |
| `POST /api/account/deactivate` | provjeri lozinku, suspenduje račun, ugasi sve sesije i kodove, upiše historiju |

Adrese stranica: `/moj-profil` i `/postavke`, `/postavke/sigurnost`, `/postavke/privatnost`, `/postavke/racun`.

## 6. Koraci faze 1

| # | Šta | Gotovo kad |
|---|---|---|
| 1 | sheme, ugovor, rute, ključevi grešaka | `npm run check` prolazi |
| 2 | server: profil, lozinka, deaktivacija | pogrešna lozinka se odbija; poslije promjene druga prijava više ne radi, a ova radi |
| 3 | stranice Moj profil i Postavke | izmjena imena se odmah vidi u headeru; deaktiviran račun se ne može prijaviti |
| 4 | recenzenti, desktop i 390 px, tehnička dokumentacija, mapa prenosa | nema otvorenih nalaza |

## 7. Faza 2 i otvorene odluke

Koraci: kolone (slika, datum izmjene lozinke i šta odluke 1 traže), zapis promjene lozinke i neuspjele potvrde lozinkom u aktivnosti i sigurnosnim događajima (novi tipovi traže migraciju), slika profila preko postojećeg modula slika, brisanje računa s anonimizacijom (i emailova u dnevniku slanja), mapiranje starih tabela u `uvoz-podataka.md`.

1. **Interesovanja i država:** u registraciji novog sistema ih nema. Prenijeti u Postavke ili ukinuti?
2. **Javni profil po linku:** prenijeti sada ili uz „ličnu kartu“ (modul Razvoj)? Do odluke postoji samo vlastiti profil.
3. **Kartica „Sistemska rola i permisije“:** stare uloge ne postoje. Prijedlog: pregled vlastitih banaka i uloga u timu, ili izostaviti.
