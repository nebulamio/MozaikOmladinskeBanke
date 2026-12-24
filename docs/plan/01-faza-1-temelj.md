# Novi MOB: faza 1 (temelj)

22.12.2026. Prototip ekrana: https://claude.ai/artifact/W4H8upkWHejz8kjD9vqRqp

## Pravila koja važe od prvog dana

1. **Sistem kreće prazan.**
   - Seed pravi samo jednog system admina.
   - Svi ostali se registruju kroz običnu registraciju.
2. **Stari sistem se uvozi kasnije, jednom skriptom.**
   - Šema se od početka pravi tako da uvoz bude moguć (dio 4).
   - U fazi 1 se ništa ne uvozi.
3. **Uloge postoje samo u timu banke:** asistent, koordinator, voditelj i savjetnik.
   - Pored system admina to su jedine uloge (odluka 23.12.2026).
   - Svaka ima svoj sistemski paket. Osoba ga dobija dodjelom uloge na banci i važi samo za tu banku i godinu.
   - Pravilo u kodu smije suziti akciju po ulozi, a pristup daje samo paket.
4. **Nema uloga komisija, OOG, OB admin, referent i sličnih.**
   - Umjesto njih admin napravi paket (npr. „Referent“) i dodijeli ga osobi.
5. **Pristup = osoba × banka × godina + osoba × ekran × akcija.**
   - Paket je imenovan skup ekrana i akcija.
   - Akcije na grant ekranima nose vrstu: narandžasti, plavi ili obje.
6. **Status:** ko ima „Promjena statusa“, bira bilo koji status koji tok u tom trenutku nudi.

## 1. Šta ulazi u fazu 1

| # | Dio | Gotovo kad |
|---|---|---|
| 1 | Repo, baza, migracije, provjera tsc + build na PR-u | prazna aplikacija se diže lokalno i na dev okruženju |
| 2 | Slanje emaila (Brevo), registracija s poljima iz onboardinga, potvrda emaila kodom, prijava, odjava, zaboravljena lozinka | nova osoba se registruje, dobije kod na email i prijavi se |
| 3 | Seed system admina | jedna komanda napravi admina; ponovno pokretanje ništa ne duplira |
| 4 | Jezgro prava: katalog, tabele, `can()`, zaštita ruta, `/moj-pristup` | ruta bez izjavljene akcije ruši start servera |
| 5 | Shell: header, sidebar po dozvoljenim ekranima | sidebar prikazuje samo ekrane iz `/moj-pristup` |
| 6 | Admin ekrani: Korisnici, Osobe i ekrani, Paketi | admin pravi paket i dodjeljuje ga osobi |

**Ne ulazi u fazu 1:**
- banke i godine;
- „Osobe i banke“ i tim banke (dolaze s modulom Banke);
- grantovi, finansije, obavijesti, Razvoj;
  - uz Razvoj dolazi karijerni profil osobe („lična karta“): vještine s dokazima iz rada, karijerni put po ulogama, pogled za poslodavca, dijeljenje linkom i QR-om, ispis. Klijent je poslao primjer kako želi da izgleda (23.12.2026): https://mob-karijera-koordinatorica.tech4impact.chatgpt.site/#mladi;
- uvoz starih podataka.

**Završni test faze 1:**
1. Developerka se registruje kao obična osoba i vidi samo svoju zonu.
2. Admin ekrani joj se ne vide, a API vraća 403.
3. System admin (iz seeda) vidi Korisnike, Pakete i Osobe i ekrane, i može joj dodijeliti paket.

## 2. Kako se radi, korak po korak

### Korak 1: repo i stack

Stack je isti kao u staroj aplikaciji, jer ga tim zna. Struktura je `client/`, `server/` i `shared/`.

| Dio | Tehnologije |
|---|---|
| Frontend | React 18, Vite, TanStack Query, wouter, Tailwind |
| Backend | Express, zod |
| Baza | Drizzle ORM, Postgres 16; zajednička testna baza i bucket na Neonu (odluka 24.12.2026), hosting aplikacije još nije odabran |
| Lozinke i email | bcrypt; Brevo, isti provider kao stara aplikacija |

Konvencije prenesene iz stare aplikacije:
- greške kao `ErrorKey`, poruke na bosanskom na FE;
- statusi i ponovljene vrijednosti samo kao konstante;
- mali fajlovi;
- svaka lista se stranica i filtrira u SQL-u.

Tajne (DB URL, JWT tajna, `BREVO_API_KEY`, podaci seed admina) su samo u `.env`, nikad u repou.

### Korak 2: registracija i prijava

Prototip ekrana: https://claude.ai/artifact/7HaHKyWEjyrkDaaG7UydcF

**Prije registracije i prijave mora postojati:**

| # | Šta | Zašto |
|---|---|---|
| 2.1 | **Slanje emaila preko Brevo** (`BREVO_API_KEY`, `APP_SENDER_EMAIL`, `APP_SENDER_NAME`); mali modul `sendEmail(to, subject, html)` i dva šablona u kodu: kod za potvrdu i kod za novu lozinku | bez emaila nema potvrde računa. Šabloni prelaze u notifikacijski centar kad dođe taj modul |
| 2.2 | **Tabele** `users`, `user_profiles`, `auth_codes`, `sessions` (ispod) | registracija upisuje račun i profil zajedno |
| 2.3 | **Pravila lozinke** u `shared/` (8+ znakova, veliko i malo slovo, broj, specijalni znak), ista na FE i serveru | isto kao danas (`shared/password-policy.ts`) |
| 2.4 | **Zaštita**: ograničenje broja pokušaja (registracija, prijava, kod, novi kod), blokada privremenih email domena | stara aplikacija ima oboje; bez toga se kodovi mogu pogađati |
| 2.5 | **Stranice Uslovi korištenja i Politika privatnosti** | registracija traži da se prihvate; tekst se preuzima iz stare aplikacije |
| 2.6 | **Javni layout** (header s logom i dugmetom Prijava) | ekrani registracije i prijave žive u njemu |

**Registracija = stari obrazac + prvi korak onboardinga.** Onboarding korak 1 se ukida, jer su ta polja sada u registraciji:

| Polje | Obavezno | Pravilo |
|---|---|---|
| Ime, Prezime | da | |
| Email | da | jedinstven, sprema se malim slovima |
| Lozinka, Potvrda lozinke | da | pravila iz 2.3 |
| Broj telefona | da | spremi se kao `+387…`; `0…` se pretvara u `+387…` (kao danas) |
| Grad | da | |
| **Datum rođenja** | da | **cijeli datum**, ne samo godina; najmanje 16 godina, kako piše u Politici privatnosti i Uslovima (odluka 23.12.2026; stari sistem je nudio godine do tekuće − 14) |
| Spol | da | Ženski, Muški, Ostalo |
| Pripadnost grupama | da | bar jedna opcija; „Ništa od navedenog“ isključuje ostale. Opcije su iste kao danas (`SOCIAL_CATEGORIES`) |
| Uslovi korištenja i Politika privatnosti | da | sprema se datum prihvatanja |

Koraci 2 (interesovanja) i 3 starog onboardinga nisu dio faze 1.

**Tok:**
1. Registracija → račun se napravi kao nepotvrđen → email s **6-cifrenim kodom**, važi 15 minuta.
2. Potvrda: unos koda; „Pošalji novi kod“ najranije nakon 60 s; novi kod poništava stari.
3. Poslije potvrde osoba je prijavljena i vidi samo Korisničku zonu.
4. Prijava nepotvrđenog računa vodi na potvrdu i šalje novi kod.
5. Zaboravljena lozinka: email → kod → nova lozinka; poruka je ista bez obzira postoji li račun; nova lozinka odjavljuje sve druge sesije.

Danas je kod 6 znakova iz UUID-a (slova i brojevi, `auth-routes-extracted.ts:264`). U novom sistemu su samo cifre, jer se lakše kucaju na mobitelu.

**Tabele:**

| Tabela | Kolone |
|---|---|
| `users` | `id`, `email` (jedinstven), `first_name`, `last_name`, `password_hash`, `email_verified_at`, `status` (aktivan/suspendovan), `terms_accepted_at`, `created_at`, `last_login_at` |
| `user_profiles` | `user_id`, `phone`, `city`, `birth_date` (date), `gender`, `social_categories` (niz) |
| `auth_codes` | `user_id`, tip (potvrda/nova lozinka), hash koda, ističe, broj pokušaja, iskorišten |
| `sessions` | sesija na serveru (ne JWT ni refresh token): heš tokena, rokovi; vidi `02-korak-2-racun.md` |

- Lozinke: **bcrypt**, isto kao stara aplikacija, da uvezeni hashevi kasnije rade bez reseta.
- Kod se u bazi čuva samo kao hash; poslije 5 pogrešnih pokušaja kod se poništava.
- Suspendovan račun gasi sve sesije odmah.
- Pri uvozu: stari profil ima samo godinu rođenja (`birth_year`), pa uvezene osobe dopunjavaju datum pri prvoj prijavi.

### Korak 3: seed system admina

- Komanda `npm run db:seed` čita `SYSTEM_ADMIN_EMAIL` i `SYSTEM_ADMIN_PASSWORD` iz `.env`.
- Napravi osobu i upiše joj oznaku system admina (`users.is_system_admin`). Prvobitni paket „System admin“ je ukinut 23.12.2026.
- Idempotentna je: ako system admin postoji, drugo pokretanje ga ne mijenja.
- Pravila:
  - system admin je samo jedan; aplikacija ga ne može ni dodati ni ukloniti;
  - poslije seeda sve ide kroz aplikaciju, nikad ručni SQL.

### Korak 4: jezgro prava

**Katalog u kodu** (`shared/access/catalog.ts`) je jedini izvor za server, FE i bazu:

```ts
// modul → ekran → akcije; ključ akcije je stabilan i nikad se ne preimenuje
{ module: "administracija", screen: "korisnici", actions: [
  { key: "korisnici.pregled", label: "Pregled" },
  { key: "korisnici.suspenduj", label: "Suspenduj ili aktiviraj" },
]},
// grant ekrani kasnije dobijaju grantTypes: ["orange","blue"]
```

Na startu servera se u `access_actions` dodaju akcije koje nedostaju, da bi baza imala strane ključeve. Akcija koja nestane iz koda se ne briše, nego je `db:migrate` označi kao neaktivnu.

**Tabele:**

| Tabela | Šta drži |
|---|---|
| `access_actions` | ključ, aktivna (modul i ekran su u katalogu, nazivi u prevodima) |
| `packages` | naziv (jedinstven), `system_key` („Korisničku zonu“ i 4 paketa uloga pravi aplikacija) |
| `package_actions` | paket, akcija |
| `user_packages` | osoba, paket |
| `user_actions` | pojedinačne akcije osobe |
| `access_audit` | ko je kome šta promijenio i kad |

Tabele `user_banks` (osoba×banka×godina) i `bank_team` (4 uloge) dolaze s modulom Banke.

**Odluka:**

```ts
can(userId, anyOf: readonly ActionKey[]): Promise<boolean>
```

- Efektivne akcije = unija paketa osobe i njenih pojedinačnih akcija.
- Opseg banke i godine se dodaje s modulom Banke, a vrsta granta (`grant_types`) s prvim grant ekranom.
- Prava se čitaju iz baze na svaki zahtjev, bez keša, pa promjena važi odmah.

**Pravila za izmjene pristupa** (`server/modules/access/accessRules.service.ts`, zovu ih svi moduli):
- Ekrane „Korisnici“, „Osobe i banke“, „Paketi“ i „Osobe i ekrani“ vidi i koristi samo system admin (odluka 23.12.2026). Njihove akcije se ne mogu staviti u paket ni dodijeliti osobi.
- Ni system admin ne mijenja vlastiti pristup.
- System admin je samo jedan i daje ga isključivo seed. Izvan je paketa i dodjele: uvijek ima tačno sistemske ekrane, i to mu se ne može ni oduzeti ni proširiti (odluka 23.12.2026).
- Paket koji neko ima se ne može obrisati.

**Zaštita ruta:**
- Svaka ruta izjavljuje pristup: `actionRoute(metoda, putanja, ACTION.USERS_VIEW, …)`, `authenticatedRoute` ili `publicRoute`.
- Ruta bez izjave ruši start servera (deny by default).
- Server provjerava akciju, nikad ekran.

**`GET /api/moj-pristup`** vraća jedan odgovor; FE iz njega gradi sidebar i skriva dugmad:

```json
{ "user": { "id": 1, "email": "…", "firstName": "…", "lastName": "…" },
  "actions": ["korisnici.pregled"],
  "screens": ["korisnici"] }
```

### Korak 5: shell

- Javni header ostaje javan.
- Poslije prijave je isti header (obavještenja, poruke, profil) i sidebar sa samo dozvoljenim ekranima.
- Ruta ekrana bez prava pokazuje „Nemaš pristup“, a ne prazan ekran.

### Korak 6: admin ekrani (po prototipu; izgled opisan u `02-korak-2-racun.md`, dio 7)

| Ekran | Šta radi |
|---|---|
| Korisnici | lista sa pretragom i stranicama, detalji osobe, suspenduj ili aktiviraj |
| Osobe i ekrani | lista osoba s paketima; olovka otvara panel s paketima i akcijama koje se mogu dodijeliti; akcije iz paketa su zaključane |
| Paketi | lista, novi paket (prazan, kopija paketa ili pristup osobe), uređivanje; izmjena važi odmah za sve koji ga imaju |

## 3. Podjela na dva developera

| Korak | Developer A | Developer B |
|---|---|---|
| 1–3 | repo, šema, registracija i prijava (API), seed | ekrani prijave, registracije i reseta lozinke |
| 4–5 | katalog, tabele prava, `can()`, zaštita ruta, `/moj-pristup` | shell i sidebar na mock `/moj-pristup` |
| 6 | admin API (Korisnici, paketi, pojedinačne akcije, audit) | admin ekrani na mock API-ju, pa povezivanje |

**Dogovor prvog dana:** A objavi tri stvari, i od tada se mijenjaju samo uz dogovor:
- fajl kataloga;
- potpis `can()`;
- JSON oblik `/moj-pristup`.

Jezgro prava mijenja samo A. Nova akcija u katalogu ide kao mali zaseban PR.

## 4. Pripremljeno za kasniji uvoz starog sistema

Ništa se ne uvozi sada, ali šema se pravi tako da kasnije stane jedna skripta:

| Šta | Kako je pripremljeno |
|---|---|
| Osobe | jedinstven email (`legacy_id` se dodaje tek s uvozom); bcrypt hashevi rade, pa ljudi zadržavaju lozinku. WordPress `$P$` hashevi traže reset, kao i danas |
| Banke, godine, prijave… | kolone za uvoz (`legacy_id`) dodaju se tek s uvozom, u njegovoj migraciji |
| Stare uloge (komisija, OOG, OB admin…) | pri uvozu admin bira koji paket svaka stara uloga dobija, npr. komisija → „Plave aplikacije: pregled“; uloga se ne prenosi |
| Asistent, koordinator, voditelj, savjetnik | prenose se u tim banke (modul Banke) |
| Historija | stari `user_access_history` ide u `access_audit` kao uvezeni zapisi |

## 5. Prvo što treba uraditi

1. Repo je napravljen (`nebulamio/MozaikOmladinskeBanke`); baza je zajednički Postgres na Neonu. Potvrditi stack iz koraka 1.
2. Developer A piše šemu iz koraka 2 i 4 te fajl kataloga s admin ekranima; developer B kreće s ekranima prijave i registracije.
3. Dogovoriti tri ugovora iz dijela 3, pa nastaviti paralelno.

## 6. Poslije faze 1: notifikacijski centar (faza 2)

Podjela na 2a i 2b (potvrđena 23.12.2026) i detaljan plan: `03-faza-2-obavijesti.md`. Redoslijed svih faza: `00-redoslijed-razvoja.md`.

Dogovoreno 22.12.2026:
- **Faza 1:** emailovi za potvrdu računa i novu lozinku idu kroz jednu funkciju `notify(akcija, podaci)`. Ključevi akcija su isti kao u starom centru (`account_verification`, `password_reset_requested`), a funkcija za sada samo šalje email preko Brevo.
- **Faza 2** (od 23.12.2026 ide u dva dijela, 2a i 2b, umjesto odjednom): stari notifikacijski centar se prenosi u komplet:
  - šabloni, red za email, zvono u headeru, log, postavke i admin ekran;
  - mijenja se samo unutrašnjost `notify`;
  - primaoci se vežu za akcije i banke („osobe koje imaju akciju X na banci“) umjesto uloga i permisija.
- **Faza 3+:** svaki novi modul donosi svoje akcije u centar. Stari centar ima 48 akcija (stanje 23.12.2026) (`shared/constants/notification-center/actions.const.ts`), od kojih su samo 3 za račun.
- Šabloni iz stare baze dolaze s uvozom podataka.
