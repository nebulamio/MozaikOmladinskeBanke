# Faza 1, korak 2: račun, prijava, sesije i lokalizacija

22.12.2026. Dogovoreno s korisnicom; još nije u kodu.

Stari sistem je izvor: šta postoji i šta se čuva. Tabele se ne prepisuju, nego se prave nove. Iz starog se prenosi jedno po jedno, kako korisnica odredi; ostalo se samo bilježi u `mapa-prenosa.md`. Tvrdnje o starom sistemu su iz grane `origin/development` (pregledano 22.12.2026, 59 commita poslije `d8aecbea1`).

## 1. Sesije

### Odluka: neprozirna sesija na serveru, bez JWT-a i bez refresh tokena

| Dio | Kako |
|---|---|
| Token | 32 nasumična bajta (256 bita) iz `crypto.randomBytes`, base64url; u bazi samo SHA-256 heš |
| Kolačić | `__Host-mob_session` (u razvoju `mob_session`, jer `localhost` nema HTTPS); `HttpOnly`, `Secure`, `SameSite=Lax`, `Path=/`, bez `Domain` |
| Rokovi | apsolutni 30 dana, neaktivnost 7 dana (konstante u `shared/`) |
| Produženje | `last_seen_at` se upisuje najviše jednom u 5 min; rok neaktivnosti se računa od njega |
| Prijava | uvijek nova sesija (novi token); preko 10 sesija po osobi briše se najstarija |
| Odjava | briše se red sesije i kolačić, uz `Clear-Site-Data: "cookies"` |
| Gašenje svih | suspenzija i nova lozinka (zaboravljena lozinka) brišu sve sesije osobe |
| CSRF | `SameSite=Lax`; svaki zahtjev koji mijenja podatke (ne GET) mora imati `Origin` jednak našem i zaglavlje `X-Requested-With` (šalje ga samo naš API klijent); tijelo samo JSON; GET nikad ne mijenja podatke |
| Svaki zahtjev | jedan upit: sesija po hešu + status osobe; istekla, obrisana ili suspendovana → 401 |

Klijent ne drži nikakav token, a JS ne vidi kolačić. Stanje prijave FE čita iz `/api/auth/me` (u koraku 4: `/api/moj-pristup`).

### Zašto ovako

- **RFC 10017 (BCP 212, avgust 2026)**:
  - za frontend i API na istom domenu, bez vanjskog OAuth servera, preporučuje sesiju na serveru u kolačiću (odjeljci 1 i 7.1);
  - tokeni u `localStorage` nisu zaštićeni od zlonamjernog JS-a (odjeljci 5 i 8.5);
  - rotacija refresh tokena „nije dovoljna“ zaštita (odjeljak 5.1.2).
- **OWASP ASVS 5.0**:
  - token od najmanje 128 bita iz CSPRNG-a (7.2.3) i novi token pri prijavi (7.2.4);
  - sve sesije se gase kad se račun isključi ili obriše (7.4.2);
  - promjena prava važi odmah (8.3.2);
  - self-contained tokeni (JWT) traže dodatne mjere za opoziv (uvod u V7.4).
- **NIST SP 800-63B-4**: kolačić `__Host-`, `SameSite=Lax` ili `Strict`, samo neprozirna vrijednost; za AAL1 ukupni rok je najviše 30 dana.
- **The Copenhagen Book**:
  - provjera `Origin` za svaki zahtjev koji nije GET; zahtjev bez `Origin` se odbija;
  - sam `SameSite` nije dovoljan;
  - nova sesija pri prijavi.

### Šta je bilo u starom sistemu

- Access token je JWT od 30 min u `localStorage` (`client/src/auth/auth.const.ts:2`, `server/auth-jwt.ts:75`).
- Refresh token traje 30 dana i stoji u kolačiću `__Host-refreshToken` (`server/auth-jwt.ts:76`, `:196-205`).
- Rotacija s `family_id`, `blacklisted_tokens` i `users.sessions_revoked_at` (`server/auth-jwt.ts:465-572`, `:1015-1073`).
- Najviše 10 prijava po osobi (`server/auth-jwt.ts:316`).
- Svaki zahtjev je već čitao bazu.

Novi model zadržava dobre dijelove starog: heš u bazi, `__Host-` kolačić, 30 dana i 10 sesija. Otpadaju JWT, token u `localStorage`, rotacija, crna lista i onboarding token u `sessionStorage`.

## 2. Sesije i model prava

Pristup daju osoba × banka × godina i osoba × ekran × akcija (paketi + pojedinačne akcije). Sesija nosi samo **ko je osoba**, nikad prava. Prava se uvijek računaju na serveru.

| Zahtjev iz modela prava | Kako radi sa sesijom |
|---|---|
| Svaka ruta izjavljuje akciju; `can(userId, actionKey, scope)` | middleware iz sesije dobije `userId`, pa ruta zove `can()`; opseg (banka, godina, vrsta granta) dolazi iz zahtjeva, ne iz tokena |
| Izmjena paketa ili akcija važi odmah, bez ponovne prijave | prava se ne čuvaju u sesiji, pa nema starih prava. Keš prava je vezan za broj izmjene (`access_revision`): svaka izmjena pristupa ga poveća, a keš s drugim brojem se ne koristi. To radi i s više instanci servera, bez čekanja da keš istekne |
| Ukloni paket → ekran nestaje i API vraća 403 | sljedeći zahtjev ide kroz `can()` s novim pravima → 403. FE ponovo učita `/api/moj-pristup` kad dobije 403 i kad se prozor vrati u fokus; prelaz na drugu stranicu čita spisak iz memorije, bez poziva serveru |
| Suspenzija gasi pristup odmah | brišu se sve sesije osobe; sljedeći zahtjev → 401 |
| Sidebar i dugmad po pravima | iz `/api/moj-pristup`; FE ništa ne odlučuje, samo prikazuje |
| Pravilo uloge u timu banke sužava akciju | i to je provjera na serveru po zahtjevu; tokena se ne tiče |

Sa JWT-om bi ovo bilo teže: prava upisana u token važe do isteka tokena (ASVS 8.3.2), pa bi trebali crna lista ili broj verzije u tokenu, što je ponovo provjera u bazi na svakom zahtjevu.

Ako jednom dođe mobilna aplikacija ili vanjski API klijent, ista tabela sesija može izdati isti neprozirni token u zaglavlju `Authorization: Bearer`, bez izmjene `can()`. WebSocket (obavijesti u fazi 2) na istom domenu šalje kolačić pri spajanju.

### Otvoreno: osvježavanje spiska prava na FE

Server oduzeto pravo poštuje odmah. FE do prvog 403 ili fokusa prozora i dalje prikazuje stari spisak (npr. dugme ostaje vidljivo dok se ne klikne). Odluka o tome ostaje za kasnije. Mogućnosti:

- ostaje kako je (403 i fokus prozora);
- osvježavanje svakih nekoliko minuta (npr. 5);
- obavještenje sa servera u trenutku izmjene (SSE), zajedno s notifikacijskim centrom u fazi 2.

## 3. Lokalizacija

UI je na bosanskom, ali arhitektura od početka podržava druge jezike. Postoje dva kataloga, `bs` i `en`. Prebacivanja jezika u UI za sada nema.

| Dio | Kako |
|---|---|
| Jezici | `LOCALES` i `DEFAULT_LOCALE = bs` u `shared/constants/`; jedini izvor |
| FE tekst | `react-i18next`; nijedan tekst UI-ja nije zakucan u komponenti, sve ide kroz ključ |
| Katalozi | `client/src/i18n/locales/bs/<modul>.ts` i `en/<modul>.ts`; jedan fajl po modulu (common, auth, errors…); `bs` je izvor, `en` mora imati iste ključeve, inače pada `tsc` |
| Tipovi | i18next module augmentation (`CustomTypeOptions.resources`), pa je pogrešan ključ greška tipa |
| Greške | server vraća engleski opis + `ErrorKey`; FE prevodi `ErrorKey` iz kataloga `errors` za trenutni jezik (postojeća mapa `ERROR_MESSAGES` prelazi u katalog) |
| Vrijednosti iz skupa | `shared/` drži samo vrijednosti (npr. spol `female`, `male`, `other`); natpisi su u katalogu |
| Množina | i18next koristi `Intl.PluralRules`; za `bs` su oblici `one`, `few`, `other` (1, 2, 5; provjereno u Node 22) |
| Datumi i brojevi | samo kroz helper nad `Intl` s jezikom iz i18n (npr. `22. decembar 2026.`) |
| Emailovi | šabloni u `notify` imaju verziju po jeziku; šalje se na `DEFAULT_LOCALE` dok osoba nema jezik |
| `<html lang>` | postavlja se iz trenutnog jezika |

Kolona za jezik osobe se ne pravi sada. Dodaje se tek kad dođe prebacivanje jezika (staro `users.language` je mijenjalo samo jednu poruku pri prijavi, `server/auth-jwt.ts:827-853`).

## 4. Tabele

| Tabela | Kolone | Pravila |
|---|---|---|
| `users` | `id`, `email`, `first_name`, `last_name`, `password_hash`, `status`, `email_verified_at`, `terms_accepted_at`, `privacy_accepted_at`, `last_login_at`, `created_at`, `updated_at` | `email` je jedinstven i uvijek malim slovima (CHECK); `status` iz konstante (aktivan, suspendovan); ime i prezime odvojeno (staro ih spaja u `name`); jedan checkbox u formi upisuje oba datuma |
| `user_profiles` | `user_id` (PK, FK), `phone`, `city`, `birth_date`, `gender`, `social_categories` | sve obavezno; telefon `+387…` (CHECK); `gender` i `social_categories` iz konstanti (CHECK, bar jedna kategorija, „Ništa od navedenog“ samo sama) |
| `auth_codes` | `id`, `user_id`, `purpose`, `code_hash`, `expires_at`, `failed_attempts`, `created_at` | `purpose`: potvrda emaila ili nova lozinka; kod je HMAC s tajnom iz `.env` (6 cifara bez tajne se iz heša pogode za sekunde); jedan aktivan kod po osobi i namjeni; novi kod briše stari |
| `user_sessions` | `id`, `user_id`, `token_hash`, `created_at`, `last_seen_at`, `expires_at` | `token_hash` jedinstven; brisanje osobe briše i sesije |
| `blocked_email_domains` | `id`, `domain`, `created_at` | početna lista iz starog sistema kroz seed |
| `security_events` | `id`, `type`, `user_id`, `ip`, `user_agent`, `metadata`, `created_at` | tipovi iz konstante: neuspjela prijava, blokirana registracija, prijava suspendovanog računa |
| `activity_log` | `id`, `user_id`, `action`, `ip`, `user_agent`, `created_at` | registracija, prijava, odjava; čuva se 90 dana (kao staro, `shared/constants/activityLog.const.ts:23`) |
| `rate_limit_hits` | `key`, `hits`, `reset_at` | ograničenje pokušaja u bazi: radi s više instanci i poslije restarta (staro je bilo u memoriji) |

- Lozinke: bcrypt, cost 12 (kao staro, `server/routes/auth-routes-extracted.ts:260`).
- Nova osoba se upisuje i u Brevo kontakte (kao staro, `auth-routes-extracted.ts:294`).

## 5. Ograničenje pokušaja (granice kao staro)

| Ruta | Granica |
|---|---|
| Prijava | 30 neuspjelih u 15 min po IP-u; 10 neuspjelih u 15 min po IP-u i emailu; 100 neuspjelih u 15 min po emailu |
| Registracija | 10 u 15 min po IP-u |
| Potvrda koda | 30 neuspjelih u 15 min po IP-u; 5 neuspjelih u 15 min po IP-u i emailu; kod se poništava poslije 5 pogrešnih unosa |
| Novi kod za potvrdu | 10 u 15 min po IP-u; 3 u 15 min po emailu; najranije 60 s poslije prethodnog |
| Zaboravljena lozinka | 10 u 15 min po IP-u; najviše 1 kod u minuti i 5 na sat po osobi |
| Kod za novu lozinku | 30 u 15 min po IP-u; kod se poništava poslije 20 pogrešnih unosa (staro, `server/security/password-reset-codes.ts:21-24`: s manjim brojem bi neko ko zna tuđi email mogao blokirati tuđi reset) |

## 6. Izgled ekrana

Ekrani prijave, registracije, potvrde i nove lozinke prate temu prototipa (https://claude.ai/artifact/W4H8upkWHejz8kjD9vqRqp#ekrani-nakon-prijave), a raspored polja prototip registracije (https://claude.ai/artifact/7HaHKyWEjyrkDaaG7UydcF). Iz prototipa:
- **fontovi:** Inter za tekst, Space Grotesk za naslove;
- **boje:** glavna `#2782b8`, tamna `#1d6491`, akcent `#fcb432`, svijetla površina `#eef4fa`, linija `#cfe3f1`, tekst `#1c1917`;
- **javni header:** bijel, 60 px, s logom i dugmetom Prijava;
- **ostalo:** zaobljenja 6–10 px, dodirne površine najmanje 42–44 px.

Ove vrijednosti postaju Tailwind tema (`@theme` u `client/src/index.css`), a ne boje po komponentama.
