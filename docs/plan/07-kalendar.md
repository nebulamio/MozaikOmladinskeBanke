# Kalendar

Zahtjevi od 24.12.2026. Planirano, razvoj nije počeo. Odluke vlasnice su u dijelu 2, otvorena pitanja u dijelu 9; sve ostalo je prijedlog. Tvrdnje o starom sistemu su iz `origin/development` na `dbdf0da07`; putanje su relativne na stari repo.

## 1. Zašto

Mozaik svake godine ima plan: kada se otvaraju pozivi, kada su treninzi, rokovi, Demo Day i ugovaranje. U aplikaciji nema mjesta gdje se taj plan unosi, pa stoji na posebnoj stranici koju može mijenjati samo onaj ko mijenja njen kod.

**Cilj:** plan se unosi u aplikaciji, vide ga osobe kojima je dodijeljen, a datumi poziva dolaze iz samih poziva i ne upisuju se dvaput.

## 2. Odluke (24.12.2026)

1. Postoje dva odvojena kalendara: **privatni** (Moj kalendar) i **Mozaikov**.
2. Mozaikov kalendar ne vidi svako, nego samo osobe kojima se dodijeli.
3. Kalendar je povezan s pozivima: iz poziva čita kada je otvoren narandžasti, a kada plavi.
4. Osoba u Moj kalendar **ne upisuje** svoje događaje u MOB-u.
5. **Uvoz Google (Gmail) kalendara je na čekanju:** definiše se s klijentom. Sada se ne radi, ali se mora moći dodati kasnije (dio 6, F).

## 3. Šta imamo

| Gdje | Stanje |
|---|---|
| Novi MOB | Stavka „Kalendar“ u meniju i prazna stranica `/kalendar`, vidi je svaka prijavljena osoba. Tabele i API ne postoje. Modul Pozivi još nije napravljen |
| Prototip | Privatni kalendar: mjesec, sedmica i lista, pretraga, pet vrsta obaveza (razvoj, aplikacije, mentorstvo, finansije, sastanci). Prikazuje samo obaveze iz ekrana koje osoba ima |
| [MOB kalendar 2027](https://claude.ai/artifact/2wywWimgAzapWBXN43qJ8N) | Mozaikov plan: 71 aktivnost, godišnji pregled po programima, lista s filterima, izvoz za Google kalendar. Podaci su upisani u stranicu, uređivanja nema |
| Stari MOB | Ekrana kalendara nema. Datumi postoje na pozivima (dio 4) |

## 4. Šta poziv već zna

U starom sistemu (`shared/schema/core.schema.ts`, tabela `calls`; forma `client/src/components/ob/admin/calls/create-call/components/settingsTab.tsx`):

| Podatak | Narandžasti | Plavi | U kalendaru |
|---|---|---|---|
| Početak i kraj prijava (datum i sat) | da | da | „Poziv otvoren“ |
| Početak i kraj crowdfundinga | da | nema ga u formi | „Crowdfunding“ |
| Početak i kraj aktivnosti | „Početak / Završetak aktivnosti projekta“ | isto polje, natpis „Datum dokumentacije od / do“ | „Realizacija“ za oba |
| Rok za izvještaj | broj dana poslije završetka (forma nudi 15) | isto | „Rok za izvještaj“ |

- **Status** (zakazan, otvoren, zatvoren) računa se iz datuma prijava. Ako je „Automatsko zatvaranje poziva“ isključeno, status se postavlja ručno i može odstupati od datuma (`server/utils/calls-helper.ts`).
- **Realizacija plavog:** osoba na svojim ugovorima ove datume vidi kao „Period implementacije: od / do“ (`client/src/pages/zona/tabs/UgovoriTab.tsx`, `server/services/zona.service.ts`), a podsjetnici „Datum dokumentacije do“ uzimaju kao kraj realizacije (`shared/constants/realizationReminders.const.ts`). Posebna polja zato ne trebaju.
- **Vidljivost:** lista svih poziva je javna, bez prijave (`GET /public` u `server/routes/calls.routes.ts`).
- **Banke:** poziv važi za izabrane banke. Pri svakom čuvanju poziva datumi prijava i crowdfundinga prepisuju se svim njegovim bankama, pa su isti za sve (`syncCallDatesToCallBanks` u `server/services/calls.service.ts`).
- **Vaučer:** stari kod ima vrstu `vaucer`, ali je forma poziva ne nudi, a ekrani „Narandžasti vaučeri“ i „Plavi vaučeri“ su prazni („Sadržaj će biti dodan uskoro“, `client/src/components/ob/admin/setup/OBAdminSetup.tsx`). Novi MOB ima samo narandžasti i plavi (`shared/constants/bank.const.ts`).

**Ostalo se mora unositi:** od 71 aktivnosti iz plana za 2027, samo 6 odgovara datumima na pozivu (tri poziva, crowdfunding i dvije realizacije). Ostalih 65, npr. treninzi, intervjui, Demo Day i ugovaranje, ne postoji nigdje u sistemu.

## 5. Ko šta može

| Ko | Moj kalendar | Mozaikov kalendar |
|---|---|---|
| Svaka prijavljena osoba | vidi samo svoje | ne vidi ni karticu |
| Osoba s akcijom „Pregled“ | vidi samo svoje | vidi cijeli plan |
| Osoba s akcijom „Uređivanje“ | vidi samo svoje | dodaje, mijenja i briše aktivnosti |

- Akcije dodjeljuje system admin, kroz paket ili pojedinačno. „Uređivanje“ povlači i „Pregled“.
- Po postojećim pravilima system admin ima samo svoje administrativne ekrane, pa ni on ne vidi Mozaikov kalendar.
- Oznaka uloge na aktivnosti (asistent, koordinator, voditelj, savjetnik) služi samo za filter i ne daje pristup.

## 6. Zahtjevi

### A. Mozaikov kalendar: pregled

| # | Zahtjev |
|---|---|
| A1 | Godišnji pregled po programima (narandžasti, plavi, vaučer, opšte); klik na fazu pokazuje njene aktivnosti |
| A2 | Lista po mjesecima: datum, naziv, opis, program, format, mjesto, oznake i stanje (traje, uskoro, završeno) |
| A3 | Filteri: godina, program, vrsta, format, uloga, datum od–do; pretraga po nazivu, opisu i mjestu |
| A4 | Filter uloge je unaprijed postavljen na ulogu koju osoba ima u timu banke te godine; može se promijeniti |
| A5 | Uz filter uloge vide se i zajednički rokovi bez oznake, uz mogućnost da se sakriju |
| A6 | „Aktuelno i sljedeće“: tri najbliže aktivnosti za izabrani filter |

### B. Mozaikov kalendar: unos

| # | Zahtjev |
|---|---|
| B1 | Dodavanje, izmjena i brisanje aktivnosti, uz podatak ko je i kada to uradio |
| B2 | Obavezno: naziv, program, vrsta i datum. Neobavezno: opis, format, mjesto, napomena, uloge |
| B3 | Oblici datuma: jedan dan, period, više termina, rok („do 7. marta“) i okvirno („avgust, datum se utvrđuje“) |
| B4 | Kraj ne može biti prije početka; ista provjera u formi i na serveru |

### C. Veza s pozivima

| # | Zahtjev |
|---|---|
| C1 | Poziv se u kalendaru pojavljuje sam čim ima datume: prijave, realizacija i rok za izvještaj, a za narandžasti i crowdfunding |
| C2 | Narandžasti i plavi se razlikuju bojom i natpisom, ne samo bojom |
| C3 | Datumi iz poziva se u kalendaru ne mijenjaju; mijenjaju se samo na pozivu, a kalendar odmah pokazuje novo |
| C4 | „Otvoren“ znači isto što i na ekranu Pozivi: jedno pravilo za oba mjesta, uključujući ručno postavljen status |
| C5 | Plan se pravi mjesecima prije poziva. Zato se planirana aktivnost može vezati za poziv kad on nastane; od tada datum dolazi iz poziva i stavka se ne prikazuje dvaput |
| C6 | Klik na stavku iz poziva otvara taj poziv |
| C7 | Obrisan poziv nestaje iz kalendara; aktivnost koja je bila vezana za njega ostaje sa svojim planiranim datumom |

### D. Moj kalendar

| # | Zahtjev |
|---|---|
| D1 | Mjesec, sedmica i lista, kao u prototipu |
| D2 | Osoba vidi samo svoje obaveze; ničije druge, ni kroz API |
| D3 | Obaveze dolaze iz modula (prijave, mentorstvo, finansije, razvoj). Svaki modul svoje dodaje kad bude napravljen. Iz starog sistema već znamo: period realizacije i rok za izvještaj na ugovorima, i istek pozivnice u tim (7 dana). Za narandžasti projekat u realizaciji važe datumi aktivnosti iz same prijave, s odobrenim promjenama, a ne datumi poziva |
| D4 | Ako osoba ima i Mozaikov kalendar, prebacuje se karticama „Moj kalendar“ i „Mozaik“; bez pristupa nema kartica |

### E. Za oba

- Radi na 390 px bez bočnog skrola; godišnji pregled na mobitelu ima svoj raspored.
- Vrijeme je po Sarajevu; rok važi do kraja tog dana ako sat nije upisan.
- Server šalje samo traženi period, ne cijelu bazu.
- Tekstovi kroz kataloge `bs` i `en`.

### F. Uvoz Google kalendara (na čekanju, čeka klijenta)

**Kako ostaje moguć kasnije:** Moj kalendar skuplja stavke iz odvojenih izvora (pozivi, prijave, ugovori…), a svaki ih daje u istom obliku: naziv, početak, kraj, vrsta i link. Google je tada samo još jedan izvor, sa svojim tabelama, pa se postojeći kalendar i podaci ne mijenjaju. Unaprijed se ne pravi ništa za Google, ni tabele ni polja.

Početni prijedlog za razgovor s klijentom, ako svaka osoba uvozi svoj kalendar:

| # | Zahtjev |
|---|---|
| F1 | Osoba sama povezuje svoj Google kalendar i bira koje njegove kalendare uvozi; može prekinuti vezu kad hoće |
| F2 | Uvoz je u jednom smjeru: događaji se u MOB-u samo čitaju, a MOB ništa ne upisuje u Google. Izmjena ili brisanje u Googleu vidi se i u MOB-u, bez duplih stavki |
| F3 | Google događaji su označeni kao takvi i mogu se sakriti; vidi ih samo ta osoba, ni system admin ih ne vidi |
| F4 | Prekid veze ili brisanje računa briše uvezene događaje i pristup Googleu |
| F5 | Ako Google odbije pristup ili ne radi, ostatak kalendara radi, a osoba vidi poruku i dugme za ponovno povezivanje |

**Priprema za Google:** Google projekat na ime Fondacije, dozvola samo za čitanje kalendara, ključevi u `.env`, šifriran pristup u bazi i dopuna Politike privatnosti. Google za pristup kalendaru može tražiti provjeru aplikacije prije puštanja svim korisnicima; uslove i trajanje provjeriti u Googleovoj dokumentaciji prije početka.

## 7. Koraci

| # | Šta | Zavisi od | Gotovo kad |
|---|---|---|---|
| 1 | Mozaikov kalendar: prava, unos i pregled (A i B) | ničega | osoba s „Uređivanje“ unese aktivnost; osoba s „Pregled“ je vidi, ali je ne može mijenjati; ostali od servera dobiju zabranu |
| 2 | Unos plana za 2027 | korak 1 i dio 8 | svih 71 aktivnosti je u bazi, s ispravljenim datumima i oznakama |
| 3 | Veza s pozivima (C) | modul Pozivi | promjena datuma na pozivu vidi se u kalendaru bez drugog unosa; nijedna stavka nije dvaput |
| 4 | Moj kalendar (D) | prvi modul s obavezama | osoba vidi svoju obavezu, a druga osoba je ne vidi |
| kasnije | Uvoz Google kalendara (F) | odluka klijenta i Moj kalendar | određuje se poslije odluke |

Korak 1 može i prije Poziva. Pri izradi Poziva treba računati na C4 (jedno pravilo za status).

**Ne ulazi u prvu verziju:** kriteriji programa (pripadaju Pozivima), izvoz Mozaikovog plana u Google kalendar, upisivanje iz MOB-a u Google, email podsjetnici iz kalendara (podsjetnike o realizaciji šalje notifikacijski centar), potvrda dolaska na događaj.

## 8. Ispraviti u planu za 2027 prije unosa

1. **Poziv za plavi grant:** u kalendaru do 28.02, u kriterijima do 26.02.
2. **Demo Day za plavi:** u kalendaru 19–24.04, a u kriterijima „Demo Days i finalni izbor“ 19–29.04.
3. **Oznake uloge nedostaju** na 5 aktivnosti koje ulogu spominju u tekstu: edukacija za voditelje pilot faze (09.11.2026), dodatni trening za asistente i koordinatore (15–17.01), trijaža plavih (07.03), sastanci s OOG (09–19.03) i rangiranje (03.06).
4. **Pet aktivnosti od avgusta do decembra** ima samo okvirni datum; detaljan plan je najavljen do kraja maja.
5. **Skraćenice ADP, KDP, VDP i PDP** nigdje nisu objašnjene, ni u starom kodu. Po sadržaju su asistent, koordinator, voditelj i savjetnik; potvrditi.
6. **Rok za izvještaj narandžastog:** plan kaže 05.10, dakle 5 dana poslije kraja realizacije, a forma poziva nudi 15 dana.
7. **Trajanje plavog:** tekst ugovora u kodu kaže 4 mjeseca od potpisivanja, a po planu se potpisuje 03–18.05 i realizuje do 30.09, što je duže.

## 9. Otvorena pitanja

| # | Pitanje | Prijedlog |
|---|---|---|
| 1 | Za klijenta: treba li uvoz Google kalendara i čiji, svake osobe ili jedan zajednički Mozaikov? | Na čekanju; ne zaustavlja korake 1–4 |
| 2 | Hoće li vaučer imati svoj poziv u sistemu? | Dok se ne odluči, unosi se ručno kao aktivnost |
| 3 | Za klijenta, uz pitanje 1: šta se iz Google događaja prikazuje? | Naziv, vrijeme i mjesto; bez opisa, gostiju i priloga |
| 4 | Koji podaci plana za 2027 su tačni? (dio 8) | Odgovara Mozaik, prije koraka 2 |

**Riješeno iz starog koda (24.12.2026):**

| Pitanje | Odgovor |
|---|---|
| Šta je realizacija plavog? | Datumi s poziva, kao u starom; posebna polja ne trebaju (dio 4) |
| Vide li se pozivi osobama bez Mozaikovog kalendara? | Da, period prijava u Mom kalendaru; pozivi su javni |
| Vidi li osoba s „Pregled“ samo pozive svojih banaka? | Ne, vidi sve; pozivi su javni, a datumi isti za sve banke |
| Postoji li veza s Googleom? | Samo stara prijava Google računom (email i profil, bez kalendara), isključena 19.02.2026 |
| Šalje li kalendar emailove? | Ne; podsjetnike o realizaciji šalje notifikacijski centar |
