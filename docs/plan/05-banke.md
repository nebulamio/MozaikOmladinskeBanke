# Modul Banke

Prijedlog od 23.12.2026; odluke i otvoreno pitanje su u dijelu 7. Tvrdnje o starom sistemu su iz `origin/development` na `82c0051f8`; fajlovi ovog modula se od `5c416e3e0` nisu mijenjali. Putanje su relativne na stari repo.

## 1. Kako banke rade u starom sistemu

Ekran `/ob/admin` › Banke (`client/src/components/ob/admin/youth-banks/`, server `server/routes/obBanks.routes.ts`):

| Dio | Šta radi |
|---|---|
| Lista | pretraga po nazivu i OB ID-u, filter statusa i godine, stranice; godina je uvijek izabrana |
| Nova banka | mjesto (naziv je uvijek „Omladinska banka <mjesto>“), OB ID, prefiks (Grad, Opština, Općina), status, godina osnivanja, adresa, slug; odmah se pravi i tekuća godina |
| Olovka | ista polja; naziv, OB ID i slug ne smije imati druga banka |
| Dodaj godinu | uvijek najnovija + 1, najviše 5 godina unaprijed; prepisuje podatke, budžet i grantove iz najnovije, bez tima |
| Podaci godine | paket, opis, 2 loga, protokoli i datumi (OOG i FM), načelnik ili gradonačelnica, predstavnik općine, broj grantova, najmanji i najveći iznos za obje vrste |
| Budžet | 6 iznosa: program, projekti i biznisi, po izvoru OOG i FM; uz njih samo za čitanje uplate, potrošnja i donos |
| Tim | dodavanje i uklanjanje osobe s pozicijom i ulogom; upisuje se odmah i daje permisije |
| Zaključi godinu | samo Finance admin; traži neutrošen OOG iznos, koji se prenosi ili ne prenosi |

Ekran `/ob/admin` › Ljudi pokazuje iste dodjele iz ugla osobe i ima grupnu dodjelu, ali samo za osobe koje su te godine već u nekoj banci.

**Pravila tima** (`server/services/obAdmin.service.ts`): osoba je u banci najviše jednom po godini; u jednoj godini ima samo jednu ulogu; savjetnik, koordinator, asistent i predstavnik OOG su u jednoj banci, a voditelj i komisija mogu biti u više.

**Ko od toga zavisi:** pozivi (banke, budžet, broj i iznosi grantova), forme prijave (najmanji i najveći iznos), finansije i uplate, analitika, pregled za općinu i javna stranica banke. Zato Banke idu prije njih.

## 2. Slabosti i šta mijenjamo

| Staro | Novo |
|---|---|
| Status je slobodan tekst: „u pripremi“, „u_pripremi“ i „active“ stoje zajedno, pa dio upita traži samo „aktivna“ | Jedan skup vrijednosti iz konstante, CHECK u bazi |
| Ista godina banke može postojati dvaput; kod uzima najstariji red | Primarni ključ (banka, godina) |
| Jedinstven naziv i OB ID provjerava samo kod | Jedinstveni indeksi u bazi |
| Permisija iz tima je vezana za slug banke i nema godinu; savjetnik dobija globalnu | Pristup je red osoba × banka × godina, po ID-u banke. Promjena sluga ne dira prava |
| Dodjela i permisija su dva zapisa koja se usklađuju posebnim pravilima | Samo red u timu; prava uloge se čitaju iz njenog paketa, bez drugog zapisa |
| Provjere uloge u timu idu prije transakcije, pa ih dva istovremena zahtjeva mogu zaobići | Servis provjerava uz zaključan red osobe; šta čuva i sama baza piše u dijelu 3 |
| 6 zbirova budžeta čuva se uz iznose | Zbir se računa u upitu |
| Logo općine ima tri kolone; javna stranica prvo gleda `logo_municipality`, a admin mijenja `logo_oog`, pa se promjena možda ne vidi | Jedan logo općine po godini |
| Ime predstavnika općine stoji u koloni `rep_position` | Kolona s tačnim imenom |
| Nova godina tiho prepisuje i kolone koje forma ne pokazuje (vaučeri, memorandum, kontakt osoba) | Prepisuje se samo ono što osoba vidi |
| Zaključana godina i dalje prima izmjene plana budžeta | Zaključana godina se ne mijenja (uz Finansije) |
| Zadnji koji sačuva prepiše tuđe izmjene | `version`, kao kod javnih stranica |
| Lista uvijek traži godinu, pa se banka bez te godine ne vidi | Filter godine ima i „Sve godine“ |

**Ne prenosi se:** vaučeri, memorandum, `contact_person`, WordPress kolone, statistika u godini (volonteri, korisnici, doprinosi) i galerija. Današnji ekran Banke ih ne prikazuje. Ako ih zatreba javna stranica ili izvještaj, dodaju se s tim modulom.

## 3. Baza

| Tabela | Kolone | Pravila |
|---|---|---|
| `banks` | `id`, `place`, `municipality_type`, `code` (OB ID, neobavezan kao u starom), `status` (aktivna, neaktivna, u pripremi), `founded_year`, `address`, `version`, audit | jedinstveno bez razlike u velikim slovima: `code` i `place`, a `place` i bez razlike u kvačicama (`translate(lower(place), 'čćšžđ', 'ccszd')`) |
| `bank_years` | `bank_id`, `year`, `funding_package` (P+, P++), `description`, `oog_protocol`, `oog_protocol_date`, `fm_protocol`, `fm_protocol_date`, `mayor_name`, `mayor_phone`, `mayor_email`, `representative_name`, `version`, audit; u koraku 5 `logo_bank` i `logo_municipality` | PK (`bank_id`, `year`); `bank_id` → `banks`, RESTRICT |
| `bank_year_grants` | `bank_id`, `year`, `grant_type`, `planned_count`, `min_amount`, `max_amount`, audit | PK (banka, godina, vrsta); broj i iznosi nisu obavezni (kao u starom), a upisani su ≥ 0; plavi: najmanji ≤ najveći; → `bank_years`, CASCADE |
| `bank_year_budgets` | `bank_id`, `year`, `category`, `source`, `amount`, audit | PK (banka, godina, kategorija, izvor); iznos ≥ 0; polje u formi nije obavezno, a neunesen iznos je prazan i u zbiru je 0; → `bank_years`, CASCADE |
| `bank_team` | `user_id`, `bank_id`, `year`, `team_role` (obavezna), ko i kada je dodijelio | PK (osoba, banka, godina); → `bank_years`, RESTRICT; jedinstveno (osoba, godina) za asistenta, koordinatora i savjetnika; indeks (banka, godina) |
| `user_banks` | `user_id`, `bank_id`, `year`, ko i kada je dodijelio | PK (osoba, banka, godina); → `bank_years`, RESTRICT; indeks (banka, godina) |

- Iznosi su `numeric(14,2)`. Vrijednosti iz konstanti i rasponi godina imaju CHECK.
- `version` je na `banks` i `bank_years`; čuvanje grantova ili budžeta provjerava i povećava verziju godine.
- `slug` i logotipi (tabela `bank_year_logos`) su dodani s javnim stranicama: `10-javne-stranice-banaka.md`.
- Ista osoba može za istu banku i godinu biti u obje tabele. Uklanjanje iz tima briše red u `bank_team` i osoba odmah gubi sva prava te uloge za tu banku i godinu. Red u `user_banks` postoji samo ako ga je system admin posebno dodao i sam ne daje nijedno pravo: važi samo uz paket ili akciju koju je osoba dobila od njega.
- Vrsta granta, kategorija i izvor su redovi, pa nova vrijednost ne traži novu kolonu.
- Dvije tabele, jer dodjele imaju različito značenje i upisuju ih različite osobe: `bank_team` osoba s akcijom na ekranu Ljudi, `user_banks` samo system admin. Tako uređivanje tima ne može obrisati ono što je dodijelio admin, ni obrnuto.
- **Prava na banci i godini** = akcije paketa uloge iz `bank_team` (samo za tu banku i godinu) + akcije ručno dodijeljenih paketa i pojedinačne akcije (na bankama iz obje tabele). Računa ih jedan helper; niko ne čita tabele direktno.
- Baza čuva pravilo jedne banke za tri uloge, a time i da osoba nema dvije od te tri. Kombinaciju voditelja s drugom ulogom provjerava servis uz zaključan red osobe.
- Promjena uloge je uklanjanje iz tima i novo dodavanje. Trag dodjela i uklanjanja ostaje u `access_audit`; za to dolaze dvije nove vrste zapisa (tim i dodjela banke).
- Dodavanje godine je jedna transakcija uz zaključan red banke; verzija kreće od 1, a audit nosi osobu koja dodaje godinu.
- Slobodno polje „Pozicija“ se ne prenosi: uloga govori isto.

## 4. Prava

| Ekran | Akcije | Ko |
|---|---|---|
| Banke (novi modul „Omladinske banke“) | `banke.pregled`, `banke.kreiraj`, `banke.uredi`, `banke.dodaj-godinu`, `banke.uredi-godinu` | kroz paket ili pojedinačno |
| Ljudi (isti modul) | `banke-ljudi.pregled`, `banke-ljudi.dodijeli` (važi i za karticu Tim na ekranu Banke) | kroz paket ili pojedinačno |
| Osobe i banke (postoji kao prazan ekran) | `osobe-banke.pregled`, nova `osobe-banke.dodijeli` | samo system admin |

- **Odluka 23.12.2026:** system admin ima samo ekrane koje već ima. Sve radnje na bankama i u kasnijim modulima su akcije koje system admin dodijeli osobi, pa ih radi ona. Zato i tim banke uređuje osoba s akcijom `banke-ljudi.dodijeli`.
- **Uloge (odluka 23.12.2026):** pored system admina postoje samo asistent, koordinator, voditelj i savjetnik, i svaka ima svoj sistemski paket. Paketi već postoje (`TEAM_ROLE`, `SYSTEM_PACKAGE`); akcije im bira system admin. Ko dodijeli ulogu na banci, time osobi daje i paket te uloge za tu banku i godinu, pa se svaka dodjela upisuje u `access_audit`.
- Dodjelu bez uloge pravi system admin u „Osobe i banke“.
- **Paket uloge prima samo akcije s opsegom banke.** Katalog ih označava; ostale (npr. `banke.uredi`, `javne-stranice.uredi`) nisu ponuđene u paketu uloge i server ih odbija, jer bi važile za sve banke. Oznaka dolazi s prvom takvom akcijom.
- Niko ne mijenja vlastitu dodjelu.
- **Kada se gleda dodijeljena banka (odluka vlasnice 25.12.2026):**
  - **Sistemski ekrani** (Banke, Ljudi, Pozivi: pravljenje i popunjavanje banaka, dodjeljivanje osoba, pravljenje poziva) traže samo ekran i akciju, a važe za sve banke. Za njih se banka ne može ni dodijeliti.
  - **Funkcionalnosti vezane za banku** (prijave za asistente, prijave za grantove, bodovanje, finansije banke) traže **i ekran i banku**: osoba ima akciju, a banka joj je dodijeljena za tu godinu (`user_banks` ili `bank_team`). Bez ijedne banke lista je prazna. Uloga se u kodu ne provjerava.
  - Provjeru banke uvodi prvi takav ekran, „Prijave za asistente“ (`11-kviz.md`, dio 7); svi kasniji koriste istu.
- System admin po pravilu nema ekran Banke; banke unosi osoba s paketom.

## 5. Ekrani

**Banke:** lista kao danas (pretraga, status, godina), nova banka, olovka, dodaj godinu i panel godine s karticama Podaci godine, Budžet (samo plan) i Tim (dodaj i ukloni člana uz akciju ekrana Ljudi, inače pregled).

**Ljudi:** zasebna stavka u meniju (odluka 23.12.2026, bez prekidača na ekranu Banke). Lista osoba s ulogom i bankama za godinu; samo osobe koje su te godine u nekoj banci, kao u starom sistemu (odluka 23.12.2026); nova osoba se dodaje na ekranu Banke, na kartici Tim. Filteri godina, banka i uloga; panel osobe i grupna dodjela s pregledom prije čuvanja, u kojoj osoba u novoj banci dobija ulogu koju već ima. Čita i piše isti `bank_team` kao kartica Tim.

**Uklanjanje iz tima** (kartica Tim, panel osobe i grupno) uvijek traži potvrdu: modal navodi osobu, ulogu, banku i godinu i upozorava da osoba gubi sva prava te uloge (odluka 23.12.2026). Ostaju joj svi ekrani i akcije koje ima iz drugih paketa ili pojedinačno, i kad se ista akcija nalazi i u paketu uloge. Akcije s opsegom banke tada važe samo na bankama koje i dalje ima (druga uloga u timu ili `user_banks`).

**Osobe i banke** (system admin): lista osoba s dodijeljenim bankama i bankama iz tima za godinu, a olovka otvara izbor banaka (`user_banks`) s dugmetom „Izaberi sve banke“; uz banku se vidi uloga ako je osoba ima iz tima. Umjesto matrice s kolonom za svaku banku, jer bi na mobitelu tražila bočni skrol.

Uplate, potrošnja, donos i zaključivanje godine zavise od zahtjeva za plaćanje i dolaze s Finansijama. Javna stranica banke dolazi poslije ovog modula.

## 6. Koraci

| # | Šta | Gotovo kad |
|---|---|---|
| 1 (urađeno) | `banks` i `bank_years` s konstantama i migracijom | baza odbija duplu godinu, naziv i OB ID |
| 2 (urađeno) | akcije u katalogu, API i ekran Banke: lista s filterom statusa, nova banka, olovka | osoba s paketom napravi banku, osoba bez njega dobija 403 |
| 3 (urađeno) | `bank_year_grants` i `bank_year_budgets`; dodaj godinu, podaci, plan budžeta; filter godine u listi | nova godina ima podatke iz prethodne; istovremena izmjena se odbija |
| 4 (urađeno; helper za opseg dolazi s prvom akcijom koja važi po banci) | `bank_team` i `user_banks`; Tim u panelu godine; Ljudi: panel osobe, pa grupna dodjela; Osobe i banke; helper za opseg; broj osoba po paketu uloge | druga banka za koordinatora se odbija; helper vraća akcije uloge samo za njenu banku i godinu (kroz ekran se vidi s prvom akcijom koja ima opseg banke); system admin dodijeli banku bez uloge |
| | Proba poslije svakog koraka | system admin dodijeli nove akcije testnom korisniku, koji ih isproba; bez akcije server vraća 403 |
| 5 | logotipi (urađeno 25.12.2026, `10-javne-stranice-banaka.md`) | slika se učita i vidi poslije čuvanja |
| 6 | recenzenti, desktop i 390 px, tehnička dokumentacija, mapa prenosa; provjera mapiranja za uvoz (`uvoz-podataka.md`, dio 4) | nema otvorenih nalaza |

## 7. Odluke

1. **Nova godina (23.12.2026):** kao u starom sistemu: prepisuju se svi podaci godine (i protokoli s datumima), grantovi i plan budžeta, a tim se unosi ponovo. Osoba prvo pregleda popunjenu formu; godina se upisuje tek na „Sačuvaj“. Po potrebi se mijenja uz modul Razvoj.
2. **Obavezna polja (23.12.2026):** ista su kao u starom sistemu; ništa ne postaje obavezno ni neobavezno bez odluke. Kod banke su obavezni mjesto, vrsta (nova banka ima „Grad“) i status (nova ima „U pripremi“). U podacima godine i budžetu nijedno polje nije obavezno; prazan plavi iznos znači 1.000 odnosno 6.000 KM.

**Otvoreno:** osobe kojima trebaju sve banke (npr. referent). Prijedlog: „Sve banke“ u „Osobe i banke“ upisuje sve banke izabrane godine; banka dodana poslije se dodjeljuje posebno.
