# Mozaik omladinske banke (novi MOB)

Nova aplikacija samo za MOB. Stari sistem je repo `/Users/mersedaspahic/Projects/MOB/OmladinskeBanke` (u sesiji: `/add-dir` na tu putanju). Služi samo za čitanje i provjeru, nikad se ne mijenja odavde. Pratimo njegovu granu `development` preko commita upisanog u `docs/plan/mapa-prenosa.md`; prije svakog modula provjeri izmjene od tog commita (koraci su u mapi) i ažuriraj red u mapi kad se nešto prenese.

Stack: React 18 + Vite + TanStack Query + wouter + Tailwind (`client/`), Express + zod (`server/`), Drizzle ORM + Postgres (zajednička testna baza na Neonu), zajedničko u `shared/` (konstante, zod sheme, Drizzle šema, katalog prava). Plan rada: `docs/plan/`.

## Kako radimo

- Odgovori korisnici na bosanskom, kratko, jedna tema odjednom.
- Prije koda: plan iz `docs/plan/`. Faze idu redom, jedna po jedna.
- Razmišljaj kao principal arhitekt: šema i kod moraju biti skalabilni, ponovo upotrebljivi i laki za nadogradnju. → skill `mob-arhitektura`, `mob-baza`
- Implementira se samo ono što je traženo; dodatke predloži, ne radi ih.
- **Samo ono što treba sada (YAGNI):** dodaje se samo ono što trenutni korak stvarno koristi. Ništa „za kasnije“ i ništa samo zato što postoji u starom sistemu; dodaje se tek kad zatreba. → skill `mob-arhitektura`
- Commit i push samo kad korisnica kaže.

## Pravila koja uvijek važe

1. **Ništa hardkodirano.** Statusi, vrste, granice, ključevi, rute, poruke i ponovljene vrijednosti su konstante ili enumi u `shared/`. Nikad `=== "draft"`, nikad magični broj. → skill `mob-arhitektura`
2. **Greške:** server vraća `ErrorKey` (engleski ključ), FE prikazuje bosansku poruku iz jedne mape. Nikad bosanski tekst u API odgovoru. → skill `mob-error-key`
3. **Prava:** pristup daju samo osoba × banka × godina i osoba × ekran × akcija (paketi + pojedinačne akcije). Uloga u timu banke daje samo svoj paket, i to samo za tu banku i godinu; provjera u kodu gleda akciju, nikad ulogu. Svaka ruta izjavljuje akciju; ruta bez izjave ruši start. → skill `mob-prava`
4. **Validacija i opseg na serveru**, FE ponavlja ista pravila iz istih shema i konstanti. → skill `mob-validacija`
5. **Liste:** paginacija, filteri i pretraga uvijek u SQL-u; svaka tabela ima pretragu; filteri su padajući izbori; kolona s datumom ima filter od–do.
6. **API:** jedan oblik odgovora, liste i grešaka. → skill `mob-api`
7. **Forme:** greška uz polje, granice kao server, dugme onemogućeno dok traje slanje. → skill `mob-forme`
8. **Mobitel:** svi ekrani rade na 390 px, bez bočnog skrola. → skill `mob-mobile`
9. **Tekst u UI:** bosanski, ali uvijek kroz lokalizaciju (katalozi `bs` i `en`, nikad tekst zakucan u komponenti; detalji u `docs/plan/02-korak-2-racun.md`, dio 3); **oba roda punim riječima** (koordinator ili koordinatorica, bio ili bila; nikad `/ica`, `/la`). Bez uvodnih rečenica i objašnjenja ekrana. Oko = samo pregled; olovka = uređivanje.
10. **Baza:** svi developeri koriste istu testnu bazu (`mob-test`) i isti bucket na Neonu, Postgres 16 (odluka 24.12.2026); aplikaciju svako pokreće kod sebe, a hosting još nije odabran. Migraciju na zajedničkoj bazi pokreće samo vlasnica, tek kad je kod spojen u zajedničku granu; agent samo kad ona to izričito traži za tu bazu. Nova migracija se prvo isproba na lokalnoj bazi ili zasebnoj Neon grani. Server s kodom koji nije spojen ne pokreće se na zajedničkoj bazi, jer start svima mijenja katalog akcija i šablone obavijesti. Migracije samo kroz Drizzle. Uvijek se zna kada je i ko kreirao, mijenjao i obrisao podatak (`auditColumns`, `softDeleteColumns` u `shared/schema/audit.ts`; brisanje je `deleted_at`, ne `DELETE`). → skill `mob-migracije`, `mob-baza`
11. **Tačnost:** sve što se napiše o ponašanju aplikacije (novoj ili staroj) mora biti provjereno u kodu u toj sesiji. → skill `mob-tacnost`
12. **Tajne:** lozinke, tokeni, adrese baza i ključevi nikad u repo, dokumente ni chat. Samo `.env` (u `.gitignore`); `.env.example` bez vrijednosti.

## Odluke o domeni (22.12.2026)

- Sistem kreće prazan. Seed pravi samo jednog system admina; ostali se registruju i admin im dodjeljuje pristup. Stari sistem se kasnije uvozi skriptom; ono što uvoz treba (npr. `legacy_id`) dodaje se tek tada.
- **Pored system admina postoje samo 4 uloge, u timu banke:** asistent, koordinator, voditelj, savjetnik (odluka 23.12.2026). Svaka ima svoj sistemski paket istog ključa (`TEAM_ROLE` → `SYSTEM_PACKAGE`): akcije u njemu bira system admin, a paket se dobija dodjelom uloge na banci, ne ručno. Pravilo u kodu smije suziti akciju po ulozi.
- Komisija, OOG, OB admin, referent i slično **nisu uloge**: admin pravi paket (npr. „Referent“) i dodjeljuje ga.
- **Korisnike, pakete, ekrane, akcije i dodjelu pristupa vidi i mijenja samo system admin** (odluka 23.12.2026): ekrani „Korisnici“, „Osobe i banke“, „Paketi“ i „Osobe i ekrani“ se ne mogu dodijeliti nikome drugom, ni kroz paket. System admin je samo jedan i pravi ga isključivo seed. Prepoznaje se po oznaci na računu (`users.is_system_admin`), izvan je paketa i dodjele i uvijek ima tačno te ekrane; niko mu ih ne može oduzeti niti mu dati druge. Za sve ostale pristup ide kroz pakete, ekrane i banke.
- Paket = imenovan skup ekrana i akcija, bez banke i godine; izmjena paketa važi odmah za sve koji ga imaju. „Korisnička zona“ je automatski paket za sve osim system admina.
- Akcije na grant ekranima nose vrstu: narandžasti, plavi ili obje; vrsta se bira u paketu ili kod osobe.
- „Promjena statusa“: ko je ima, bira bilo koji status koji tok u tom trenutku nudi.
- Registracija sadrži i nekadašnji prvi korak onboardinga (telefon, grad, datum rođenja, spol, pripadnost grupama). Email: Brevo, potvrda 6-cifrenim kodom.
- Notifikacijski centar dolazi u fazi 2; do tada emailovi idu kroz `notify(akcija, podaci)` s ključevima akcija iz starog centra.

## Prije commita

1. `npm run check` (tsc za server, klijent i shared) i `npm run build` prolaze (provjeri izlazni kod).
2. Pokreni odgovarajuće recenzente iz `.claude/agents/` nad izmjenama i ispravi nalaze: `architecture-reviewer`, `clean-code-reviewer`, `typescript-reviewer`, `db-schema-reviewer` (šema i migracije), `security-reviewer` (auth, prava, rute), `be-fe-validation-reviewer`, `error-key-reviewer`, `form-validation-reviewer`, `mobile-responsive-reviewer`, `accessibility-reviewer`, `performance-reviewer` (upiti i liste).
3. Skill `mob-provjera-zavrsetka`.
