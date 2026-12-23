# Uvoz podataka iz starog sistema

Uvoz je etapa 5 (`00-redoslijed-razvoja.md`), poslije svih modula. Do tada se ovdje samo bilježe odluke i mapiranje tabela; kod, kolone i skripta za uvoz ne prave se ranije.

Staro stanje je provjereno u kodu na `development`, commit `5c416e3e0` (23.12.2026). Stvarni podaci u staroj bazi nisu pregledani, pa se ne zna koliko redova pogađa koji problem.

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
| Šabloni obavijesti | Prenose se; primaoci i HTML se prilagođavaju | `03-faza-2-obavijesti.md`, dio 5 |
| Izmjene u starom sistemu | Još jedan pregled `development` pred uvoz | `mapa-prenosa.md` |

## 2. Rješenja za podatke koji ne odgovaraju novoj šemi (potvrđeno 23.12.2026)

### Koga gledamo

- Gledaju se samo osobe s aktivnim računom (`users.status` aktivan, `deleted_at` prazan) i zapisanom prijavom od **1.1.2026** (`users.last_login_at`).
- Podaci ostalih osoba se ne pregledaju i ne analiziraju. Isti filter ide u svaki upit nad kopijom stare baze, i u brojanje problema.
- Ostali računi će vjerovatno postati obrisani (nije konačno, vidi „Još otvoreno“).

Pravila ispod važe za osobe koje gledamo: ništa se ne izmišlja (nema 1. januara ni „nepoznato“), a osoba sama dopuni šta fali pri prvoj prijavi. Sve promjene šeme i ekran prave se tek uz uvoz.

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
| Račun | `users` | `users` | podjela imena, email malim slovima, izbor hasha (`password_hash` ili `wordpress_password_hash`) | pravila potvrđena (dio 2) |
| Račun | `individual_profiles` | `user_profiles` | telefon u oblik `+387…`, `lnob_categories` → `social_categories` | pravila potvrđena (dio 2) |
| Prava | `user_permissions` | `user_packages` | admin bira paket za svaku staru ulogu i permisiju, osim 4 uloge tima | mapiranje nije napravljeno |
| Prava | `user_access_history` | `access_audit` | stari podaci u `details` | pravila potvrđena (dio 2) |
| Javne stranice | `page_content_blocks` | `page_contents` | red stranice `/ob` → landing, a pravnih na `terms-of-use` i `privacy-policy`: stari blokovi u nove vrste, HTML tekst u stablo, slike u novo skladište, boje se prenose tačno; ostale stranice (pozivi, članci, rezultati) mapira njihov modul | djelimično (landing i pravne) |
| Banke | `ob_committee_assignments` | određuje modul Banke | osoba × banka × godina i uloga u timu (`position`) | čeka modul |
| Banke | `youth_banks`, `youth_bank_years` | određuje modul Banke | | čeka modul |

Uloga se u starom čuva i u `users.role` i `users.secondary_role`, pa mapiranje na pakete mora obuhvatiti i njih.

## 4. Prijedlog izvođenja (nije potvrđeno)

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

Kopija stare baze sadrži lične podatke: ne ide u repo ni u chat. Ko i gdje pokreće završni uvoz odlučuje se kad se odabere server; agent radi samo na lokalnoj bazi.
