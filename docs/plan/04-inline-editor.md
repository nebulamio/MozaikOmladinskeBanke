# Inline editor i landing stranica

23.12.2026. Vlasnica je odredila redoslijed: editor ide prije landing stranice, Poziva i „Naših rezultata“. Tvrdnje o starom sistemu su iz `origin/development` na `5c416e3e0`; putanje su relativne na stari repo.

## 1. Šta postoji u starom sistemu

| Dio | Kako radi | Gdje |
|---|---|---|
| Tekst na stranici | klik na tekst, polje izgleda isto kao tekst | `client/src/components/ob/sections/edit/OBInlineText.tsx` |
| Blokovi | „Dodaj blok“, 19 vrsta (Embed je isključen) | `client/src/components/editor/` (83 fajla) |
| Uređivanje stranice | nacrt, čuvanje, odustajanje, upozorenje na nesačuvano | `client/src/hooks/usePageContentEditing.ts`, a za `/ob` posebna, slična kopija |
| Čuvanje | jedan JSON po stranici u `page_content_blocks`; server čisti HTML i linkove | `server/services/page-content.service.ts` |

Isti editor blokova koriste landing (`/ob`), stranice iz Buildera, „Naši rezultati“, članci, pozivi, podrška projektima i pravne stranice.

Slabosti koje ne prenosimo:
- čuva se samo datum zadnje izmjene, ne i ko je mijenjao;
- zadnji koji sačuva prepiše tuđe izmjene bez upozorenja;
- dvije kopije iste logike uređivanja.

## 2. Šta pravimo prvo

1. **Zajednički editor:** uređivanje teksta na mjestu, blokovi, nacrt, Sačuvaj, Odustani i upozorenje na nesačuvane izmjene.
2. **Landing na `/`:** vide je svi. Posjetilac gore desno ima „Prijava“ i „Registracija“, a prijavljena osoba „Nazad u moj prostor“; njena Početna je na `/pocetna` i prva je poslije prijave (vlasnica, 23.12.2026).

Svaka sljedeća stranica (Naši rezultati, Pozivi, Podrži projekte) koristi isti editor.

**Blokovi:** svi iz starog editora (vlasnica, 23.12.2026: završiti sve opcije), osim onih koji zavise od drugih modula: kviz i forma dolaze s Builderom, „Kategorije i članci“ je dodan s člancima (`09-clanci.md`). Embed je isključen i u starom, pa se ne prenosi.

## 3. Baza

| Tabela | Kolone | Pravila |
|---|---|---|
| `page_contents` | `page_key` (primarni ključ), `content` (JSON), `version`, audit kolone | jedan red po stranici; `page_key` iz konstante |
| `images` | `id`, `created_at`, `created_by` | fajl je u skladištu pod istim id-jem |

- `content` provjerava zod shema iz `shared/`, ista na serveru i u editoru.
- `version` sprečava prepisivanje: ako je neko drugi u međuvremenu sačuvao, izmjena se ne upisuje i prikaže se poruka (409).
- Početni tekst landinga stoji u kodu i vrijedi dok se stranica prvi put ne sačuva.

## 4. Prava

Uređivanje je akcija u katalogu i dodjeljuje se kroz paket ili pojedinačno. Modul „Sadržaj“ ima dva ekrana: „Javne stranice“ (`javne-stranice.uredi`) i „Pravne stranice“ (`pravne-stranice.uredi`). Akcije „Pregled“ nema, jer javnu stranicu vidi svako (vlasnica, 23.12.2026). To je prva akcija koja se može dodijeliti, pa se na njoj provjerava cijelo dodjeljivanje pristupa. Čitanje stranice je javno.

## 5. Odluke

1. **Izgled landinga** (potvrđeno 23.12.2026): isti sadržaj kao sadašnja `/ob`, u stilu prototipa.
2. **Ko uređuje:** po odluci od 23.12.2026 system admin ima samo sistemske ekrane, pa landing uređuje osoba koja dobije paket.
3. **Slike:** čuvaju se u privatnom bucketu na Neonu, zajedničkom za sve developere (odluka 24.12.2026).

4. **Spisak:** „Javne stranice“ je spisak, a stranica se otvara u novom tabu s dugmetom „Uredi stranicu“ (vlasnica, 23.12.2026).
5. **Način čuvanja** (nezavisna provjera 23.12.2026): ostaje jedan JSON po stranici, jer se stranica uvijek čita i čuva cijela. Pozivi i članci dobijaju svoje tabele s kolonom istih blokova, jer im trebaju pretraga i datumi. Formatiran tekst je stablo, ne HTML; slika je id, ne adresa.

6. **Sve kao u starom editoru** (vlasnica, 23.12.2026): blok se uređuje u prozoru, a na stranici je njegov pregled. Prenesene su i slobodne boje, veličina i boja slova, zaobljenost dugmeta, podebljane i kose brojke, emoji umjesto ikone, oblik i mjesto ikone, banner preko cijelog ekrana i poravnanje.
7. **Pravne stranice** (vlasnica, 23.12.2026): uslovi korištenja i politika privatnosti se uređuju istim editorom, s posebnim ekranom koji se dodjeljuje kome treba. Početni tekst ostaje isti kao u starom sistemu.

**Predloženo za kasnije:** historija verzija s vraćanjem (stari sistem je nema; prepisan tekst se ne može vratiti) i brisanje slika koje nijedna stranica ne koristi.

## 6. Koraci

Svi koraci su urađeni 23.12.2026.

| # | Šta | Gotovo kad |
|---|---|---|
| 1 | shema sadržaja, tabela, migracija, API | sadržaj se čita javno, a čuva samo s akcijom |
| 2 | editor: tekst na mjestu, nacrt, čuvanje | izmjena se vidi odmah poslije čuvanja |
| 3 | blokovi iz dijela 2 i učitavanje slika | svaki blok se doda, uredi, pomjeri i obriše na desktopu i na 390 px |
| 4 | landing na `/` | landing vide svi; Početna je na `/pocetna` |
| 5 | recenzenti i tehnička dokumentacija | nema otvorenih nalaza |
