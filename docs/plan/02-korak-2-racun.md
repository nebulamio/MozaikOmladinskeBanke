# Faza 1, korak 2: račun, prijava, sesije i lokalizacija

22.12.2026. Dogovoreno s korisnicom. Šema, lokalizacija, server i ekrani su u kodu.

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
| Odjava | briše se red sesije i naš kolačić; bez `Clear-Site-Data`, jer bi obrisao kolačiće cijelog domena i odjavio osobu iz drugih aplikacija na njemu |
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
| Izmjena paketa ili akcija važi odmah, bez ponovne prijave | prava se ne čuvaju u sesiji, pa nema starih prava. Čitaju se iz baze na svaki zahtjev, bez keša, pa to radi i s više instanci servera |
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
| Greške | server vraća engleski opis + `ErrorKey`; FE prevodi `ErrorKey` iz kataloga `errors` za trenutni jezik |
| Vrijednosti iz skupa | `shared/` drži samo vrijednosti (npr. spol `female`, `male`, `other`); natpisi su u katalogu |
| Množina | i18next koristi `Intl.PluralRules`; za `bs` su oblici `one`, `few`, `other` (1, 2, 5; provjereno u Node 22) |
| Datumi | nazivi mjeseci su u katalogu `common`, ne iz `Intl`: Chrome nema bosanske podatke za datume i ispiše „2026 M12 22“ (provjereno 23.12.2026) |
| Emailovi | šabloni u `notify` imaju verziju po jeziku; šalje se na `DEFAULT_LOCALE` dok osoba nema jezik |
| `<html lang>` | postavlja se iz trenutnog jezika |

Postavljeno (23.12.2026): `client/src/i18n/` (init, katalozi `errors` za `bs` i `en`, `getErrorMessage`), `LOCALES` u `shared/constants/locale.const.ts`. Katalozi `common` (zadani), `auth` i `legal` došli su s ekranima računa. Helper za datume i brojeve dodaje se s prvim ekranom koji ih prikazuje. Poruka o godinama („od {{minAge}} godina“) je gramatički tačna za 5 do 20; ako granica pređe 20, poruka dobija oblike množine. Kad `bs` dobije ključ s množinom, `en` mora imati iste oblike (`_one`, `_few`, `_other`), iako `_few` ne koristi.

**Adrese stranica** (odluka 23.12.2026): na bosanskom, bez kvačica, jedna adresa za sve jezike (npr. `/prijava`, `/korisnici`, `/paketi`, `/osobe-ekrani`). Stoje samo u `client/src/app/clientRoutes.const.ts`. Stranica koja je u starom sistemu imala englesku adresu ovdje dobija bosansku. Putanje API-ja (`/api/...`) korisnici ne vide i ostaju na engleskom.

Kolona za jezik osobe se ne pravi sada. Dodaje se tek kad dođe prebacivanje jezika (staro `users.language` je mijenjalo samo jednu poruku pri prijavi, `server/auth-jwt.ts:827-853`).

## 4. Tabele

| Tabela | Kolone | Pravila |
|---|---|---|
| `users` | `id`, `email`, `first_name`, `last_name`, `password_hash`, `status`, `email_verified_at`, `terms_accepted_at`, `privacy_accepted_at`, `last_login_at` i audit kolone s brisanjem (vidi „Audit i brisanje“) | `email` je jedinstven među neobrisanim računima i uvijek malim slovima (CHECK); `status` iz konstante (aktivan, suspendovan); ime i prezime odvojeno (staro ih spaja u `name`); jedan checkbox u formi upisuje oba datuma |
| `user_profiles` | `user_id` (PK, FK), `phone`, `city`, `birth_date`, `gender`, `social_categories` i audit kolone | sve obavezno; ponovljena kategorija se odbija u zod shemi (CHECK to ne može); telefon u međunarodnom obliku `+` i 8 do 15 cifara (CHECK), lokalni broj zajednička shema pretvara u `+387…`, strani se prima; grad najviše 100 znakova; `gender` i `social_categories` iz konstanti (CHECK, bar jedna kategorija, „Ništa od navedenog“ samo sama) |
| `auth_codes` | `id`, `user_id`, `purpose`, `code_hash`, `expires_at`, `failed_attempts`, `created_at` | `purpose`: potvrda emaila ili nova lozinka; kod je HMAC s tajnom iz `.env` (6 ili 8 cifara bez tajne se iz heša pogode za sekunde); jedan aktivan kod po osobi i namjeni; novi kod briše stari |
| `user_sessions` | `id`, `user_id`, `token_hash`, `created_at`, `last_seen_at`, `expires_at` | `token_hash` jedinstven; provjera sesije traži i da osoba nije obrisana (`deleted_at`) ni suspendovana |
| `blocked_email_domains` | `id`, `domain` i audit kolone s brisanjem | početna lista iz starog sistema kroz seed; domen jedinstven među neobrisanim |
| `security_events` | `id`, `type`, `user_id`, `ip`, `user_agent`, `metadata`, `created_at` | tipovi iz konstante: neuspjela prijava, blokirana registracija, prijava suspendovanog računa |
| `activity_log` | `id`, `user_id`, `action`, `ip`, `user_agent`, `created_at` | registracija, prijava, odjava; čuva se 90 dana (kao staro, `shared/constants/activityLog.const.ts:23`) |
| `rate_limit_hits` | `key`, `hits`, `reset_at` | ograničenje pokušaja u bazi: radi s više instanci i poslije restarta (staro je bilo u memoriji) |

- Lozinke: bcrypt, cost 12 (kao staro, `server/routes/auth-routes-extracted.ts:260`).
- Pravila lozinke ostaju kao u starom sistemu (`shared/password-policy.ts`): najmanje 8 znakova, veliko i malo slovo, broj i specijalni znak; računaju se i č, ć, ž, š, đ. Lozinka duža od 72 bajta se odbija (bcrypt ostatak odsiječe). Razlog: svi postojeći korisnici imaju lozinku po tim pravilima.
- **Otvoreno:** NIST SP 800-63B-4 savjetuje bez obaveznih vrsta znakova, ali najmanje 15 znakova kad je lozinka jedina zaštita. Odluka ostaje za kasnije, najranije uz uvoz korisnika iz starog sistema.
- Nova osoba se upisuje i u Brevo kontakte, ali tek kad potvrdi email (staro odmah pri registraciji, `auth-routes-extracted.ts:294`): inače bi neko tuđim emailom prepisao postojeći kontakt.

### Audit i brisanje (odluka 23.12.2026)

Uvijek se zna kada je i ko nešto kreirao, mijenjao i obrisao.

| Vrsta tabele | Kolone | Tabele u ovom koraku |
|---|---|---|
| Podaci koje ljudi unose i mijenjaju | `created_at`, `created_by`, `updated_at`, `updated_by` (`shared/schema/audit.ts`) | `users`, `user_profiles`, `blocked_email_domains` |
| Isto, a može se obrisati | uz to `deleted_at`, `deleted_by`; red se ne briše, upiti ga isključuju | `users`, `blocked_email_domains` |
| Dnevnici (samo upis) | `created_at` i `user_id` su već odgovor na „kada i ko“ | `activity_log`, `security_events` |
| Tehnički, kratkog vijeka | samo rokovi; brišu se kad isteknu | `user_sessions`, `auth_codes`, `rate_limit_hits` |

- `*_by` je strani ključ na `users` (RESTRICT). Prazno znači da radnja nije došla od prijavljene osobe: samostalna registracija ili seed.
- Jedinstvenost (email, blokirani domen) važi samo za neobrisane redove.
- Brisanje osobe (`deleted_at`) u istoj transakciji briše njene sesije i kodove, kao suspenzija. `ON DELETE` u šemi važi samo za fizičko brisanje, koje se ne radi.
- `updated_at` postavlja baza (`now()`); `updated_by` mora postaviti servis pri svakoj izmjeni.
- `user_agent` je najviše `USER_AGENT_MAX_LENGTH` (512) znakova; server skraćuje prije upisa.
- Šta je tačno promijenjeno (stara i nova vrijednost) ove kolone ne čuvaju; to bi bila posebna tabela historije izmjena, kad zatreba.
- Kad dođe brisanje osobe (admin ekran Korisnici, korak 6): uz `deleted_at` se lični podaci anonimiziraju, kao u starom sistemu (`server/services/users.service.ts:429-455`: ime „Deleted User“, zamjenski email, obrisana lozinka i tokeni). Red ostaje radi historije.
- `ON DELETE RESTRICT` na `*_by` ne štiti red koji pokazuje samo na sebe (osoba koja je sama sebi `updated_by`); fizičko brisanje aplikacija ionako nikad ne radi.

### Jezik baze (provjereno 23.12.2026)

Baza mora znati bosanska slova, inače `lower()`, `ILIKE` i sortiranje ne rade za č, ć, š, ž, đ (pretraga „čau“ ne nađe „Čaušević“, a Č dolazi poslije Z). Obični `createdb` na Homebrew Postgresu daje jezik `C`, gdje to ne radi. Zato se baza pravi s ICU jezikom `bs` (komanda u `README.md`), a isto se traži od hostinga kad ga budemo birali.

### Čišćenje zapisa

Jedan posao u serveru, svaki sat. Postgres advisory lock osigurava da radi samo jedna instanca, a brisanje ide u serijama da ne drži duga zaključavanja. Ne zavisi od hostinga baze (`pg_cron` možda neće biti dostupan). Server ga dobija u dijelu koraka 2 za server.

| Tabela | Briše se | Indeks |
|---|---|---|
| `user_sessions` | `expires_at` prošao ili neaktivna duže od `SESSION_IDLE_TTL_DAYS` | `expires_at`, `last_seen_at` |
| `auth_codes` | `expires_at` prošao | `expires_at` |
| `rate_limit_hits` | `reset_at` prošao | `reset_at` |
| `activity_log` | starije od `ACTIVITY_LOG_RETENTION_DAYS` (90) | `created_at` |
| `security_events` | starije od `SECURITY_EVENT_RETENTION_DAYS` (365, praksa za sigurnosne logove, npr. PCI DSS 10.5.1) | `created_at` |

Istekla sesija ili kod se, osim toga, briše i čim se naiđe na njih pri provjeri.

## 5. Ograničenje pokušaja (granice kao staro)

| Ruta | Granica |
|---|---|
| Prijava | 30 neuspjelih u 15 min po IP-u; 10 neuspjelih u 15 min po IP-u i emailu; 100 neuspjelih u 15 min po emailu |
| Registracija | 10 u 15 min po IP-u |
| Potvrda koda | 30 neuspjelih u 15 min po IP-u; 5 neuspjelih u 15 min po IP-u i emailu; kod se poništava poslije 5 pogrešnih unosa |
| Novi kod za potvrdu | 10 u 15 min po IP-u; 3 u 15 min i 10 u 24 sata po emailu; najranije 60 s poslije prethodnog |
| Zaboravljena lozinka | 10 u 15 min po IP-u; najviše 1 kod u minuti i 5 na sat po osobi |
| Kod za novu lozinku | 30 u 15 min po IP-u; kod se poništava poslije 20 pogrešnih unosa (staro, `server/security/password-reset-codes.ts:21-24`: s manjim brojem bi neko ko zna tuđi email mogao blokirati tuđi reset) |

### Kod za novu lozinku ima 8 cifara (odluka 23.12.2026)

U starom sistemu kod ima 6 cifara, poništava se poslije 20 pogrešnih unosa, a novi se može tražiti 5 puta na sat (`server/security/password-reset-codes.ts:17-25`). To je do 100 pokušaja na sat po računu, oko 2.400 na dan od milion mogućih kodova (0,24 % dnevno) za nekoga ko uporno napada jedan račun. S 8 cifara ista granica daje 100 puta manju šansu. Ko zna tuđi email i dalje ga može ometati: 20 pogrešnih unosa poništava kod, a pet zahtjeva na sat troši granicu za nove kodove (izmjereno 23.12.2026). To ne daje pristup računu, a prestaje kad napad prestane. Kod za potvrdu emaila ostaje 6 cifara (`AUTH_CODE_LENGTH`), uz najviše 10 novih kodova u 24 sata po emailu (odluka 23.12.2026): s 5 pokušaja po kodu to je najviše 55 pokušaja na dan, oko 0,005 % (bez te granice oko 1.900 pokušaja, 0,19 %).

### Napomena za server

Ključ brojača u `rate_limit_hits` nosi heš subjekta (IP, email), ne sirovu vrijednost: u bazi ne ostaju lični podaci i dužina ključa je ograničena.

## 6. Server (napisano 23.12.2026)

- Rute se prave samo kroz `publicRoute` ili `authenticatedRoute` (`server/http/route.ts`), pa svaka ima izjavljen pristup, koji se provjerava na jednom mjestu (`mountRoutes`). Izjava akcije iz kataloga dodaje se u koraku 4.
- Pokušaj se broji prije provjere i vraća ako nije bio neuspjeh, pa ni istovremeni zahtjevi ne prelaze granicu.
- Kad granica zaustavi pokušaj, šire granice ga ne broje: jedna osoba koja griješi ne zaključava prijavu svima iza istog IP-a (npr. škola). Neočekivana greška servera ostaje upisana kao pokušaj.
- Konekcije na bazu imaju rokove (`server/db/client.ts`), da jedan zaključan red ne zaustavi cijeli server.
- IPv6 se broji po mreži /64, jer korisnik dobija cijelu mrežu.
- Zaboravljena lozinka i novi kod za potvrdu odgovaraju isto za svaki email; račun se traži poslije odgovora.
- Potvrda emaila traži kod i lozinku iz registracije (forma je šalje sama): ko registruje tuđi email ne smije zadržati važeću lozinku na potvrđenom računu. Poslije osvježavanja stranice osoba se prvo prijavi, pa upiše kod.
- Ime se ne piše u email dok email nije potvrđen, jer bi neko kroz njega mogao poslati tuđu poruku.
- Nova lozinka potvrđuje i email (kod je stigao na njega), poništava sve kodove i ne prijavljuje osobu.
- Brevo kontakt se šalje samo kad je podešen `BREVO_CONTACT_LIST_ID`. Razlike od starog: ne šalju se `EXT_ID` (brojevi osoba u novom sistemu bi se sudarili sa starima u istom Brevo nalogu), `COUNTRY`, `USER_TYPE`, `SOURCE`, `REGISTRATION_DATE`, `HAS_PHONE` i `PROFILE_STATUS`.
- **Brevo, kada šta treba (odluka 23.12.2026):**
  - razvoj: ništa; kod se ispisuje u konzoli servera;
  - prvo testno okruženje: `BREVO_API_KEY`, `APP_SENDER_EMAIL` i `APP_SENDER_NAME`; `BREVO_CONTACT_LIST_ID` ostaje prazan, da probni računi ne odu među prave kontakte;
  - puštanje u rad: izabrati listu i upisati `BREVO_CONTACT_LIST_ID` **prije prvih pravih registracija**. Ko potvrdi email dok je lista prazna, ne upisuje se naknadno.
- Seed (`npm run db:seed`): system admin i 149 blokiranih domena. Oznaka system admina dolazi s jezgrom prava.

## 7. Izgled ekrana

**Izgled** (boje, zaobljenost, meni, zaglavlje ekrana, prijava) prati prijedlog 4, odobren 24.12.2026: https://claude.ai/artifact/2AidKxtZ5Enx1JXXR2Rx1r. **Raspored i sadržaj** ekrana prate ranije prototipe: ekrani nakon prijave (https://claude.ai/artifact/W4H8upkWHejz8kjD9vqRqp#ekrani-nakon-prijave) i polja registracije (https://claude.ai/artifact/7HaHKyWEjyrkDaaG7UydcF).

Vrijednosti su Tailwind tema (`@theme` u `client/src/index.css`), a ne boje po komponentama:
- **boje:** glavna `#2782b8`, tamna `#1d6491` (dugmad, izabrana stavka menija i aktivna godina), žuta `#fcb432`, narandžasta `#f27f21`, tamnoplava `#0f2f47` za tekst i tamne površine, podloga ekrana poslije prijave `#f4f6f8`. Crne i ljubičaste u temi nema;
- **fontovi:** Inter za tekst i naslove u aplikaciji, na prijavi i na landingu; na ostalim javnim stranicama naslovi su Space Grotesk;
- **zaobljenost:** oznake 6 px, polja i dugmad 8 px, kartice 10 px, meni, bočni prozori i ploča na prijavi 12 px;
- **dodirne površine:** polja i dugmad 44 px na uskom ekranu, 38 px na širokom; godine u listi banaka na širokom su 32 px.

**Dijelovi ekrana**
- **Header:** bijel, 64 px, s logom i javnim stranicama; prije prijave dugmad Prijava i Registracija, poslije prijave zvono, poruke i meni osobe, a na javnim stranicama „Nazad u moj prostor“ i meni osobe. Zvono i poruke imaju svijetlu podlogu i plavu ikonu; krug s inicijalima je žut, s tamnoplavim slovima.
- **Bočni meni:** tamnoplav, s modulima i podmenijem; skupljen pokazuje samo ikone. Izabrani ekran je na plavoj podlozi; kad se ekrani modula ne vide, na njoj je modul.
- **Zaglavlje ekrana** (`PageHero`): tamnoplavo, s ikonom modula ili stranice, mjestom u meniju, nazivom i kockicama. Stoji samo gdje postoji bočni meni; javne stranice u pripremi imaju samo poruku.
- **Kockice** (`components/ui/mosaic`): pomjeraju se kao slagalica. Miruju dok je fokus u polju i kad je na uređaju uključeno manje pokreta, a dugme na jednoj kockici ih zaustavlja (WCAG 2.2.2). Izbor važi na svim ekranima do ponovnog učitavanja stranice; ne upisuje se u browser.
- **„Šta čeka mene“:** žuti jezičak uz desnu ivicu, a ispod 1024 px dugme u donjem desnom uglu. Broj dobija kad dođe njegov modul.
- **Prijava, registracija, potvrda emaila i nova lozinka** (`AuthPage`): forma lijevo, tamna ploča sa sloganom i kockicama desno; ispod 1024 px ploča je ispod forme. Prijavljena osoba koja otvori link za novu lozinku ima svoj meni, pa ploče nema.
- **Lista:** kartica s filterima i tabelom; na uskom ekranu svaki red je kartica. U listi banaka puno dugme je godina na koju se odnosi kolona „Tim“.
- **Landing:** bijela stranica. Lijevo su naslov i dugme, a desno mozaik s brojkama, čije kockice padnu na mjesto kad se prikaže i zatim miruju. Ispod su „Zašto“ kao redovi s ikonom, „Kako“ kao numerisane kartice na svijetloplavoj traci, „Šta“ u kolonama i poziv na akciju na tamnoplavoj traci. Isti prikaz se uređuje u editoru; u ove tri cjeline za ikonu se bira samo slika i boja, a oblik i mjesto važe za kartice u blokovima.

**Privremeno prazno** (sadržaj dolazi s modulom, izmišljeni brojevi i poruke se ne prikazuju): zvono, poruke, Kalendar, „Šta čeka mene“, Uputstvo i javne stranice Omladinske banke, Pozivi i Podrži projekte.

System admin je samo jedan (kasnija odluka), a ne „najmanje dva“ kao u prototipu.

Svaki novi ekran se prije koda uporedi s prototipom rasporeda i s ovim izgledom, a poslije koda i snimkom.
