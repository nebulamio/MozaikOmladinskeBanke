# Članci i kategorije članaka

**Status:** urađeno 25.12.2026 (ekrani, stranica članka, blok). Preostaje ono pod „Čeka drugi modul“ i uvoz starih podataka.

Stari sistem: OB Admin › Builder › Članci i Kategorije, blok „Kategorije i članci“ i stranica članka `/nasi-rezultati/:slug`. Pregledano na `origin/development` `210f4a827` (24.12.2026); fajlovi članaka i kategorija nisu mijenjani od `82c0051f8`. Putanje starog koda su relativne na stari repo.

U novom su to dva ekrana u modulu Sadržaj, **Članci** (`/clanci`) i **Kategorije članaka** (`/clanci-kategorije`), blok u inline editoru i javna stranica članka na istoj adresi kao u starom.

## Šta radi staro

| Dio | Staro | Gdje |
|---|---|---|
| Ko uređuje | Global Admin, OB Admin i Content Admin; ista prava za listu, izmjenu, brisanje i tekst | `CONTENT_EDIT_PERMISSIONS` u `shared/access/permisionsType.ts` |
| Lista članaka | naslov, slug, kategorije, status, datum kreiranja; od najstarijeg; pretraga po naslovu i slugu u browseru | `client/src/features/ob-builder-articles/components/ArticleBuilderList.tsx` |
| Forma članka | naslov i URL obavezni; kratki opis, cover fotografija (do 10 MB), status (zadano Nacrt) i kategorije neobavezni. Uz neobjavljenu kategoriju stoji njen status | `…/ArticleBuilderCreateContent.tsx` |
| Lista kategorija | naziv, slug, status, redoslijed, datum kreiranja; po redoslijedu, pa po datumu; pretraga po nazivu i slugu u browseru | `client/src/features/ob-builder-categories/components/CategoryBuilderList.tsx` |
| Forma kategorije | naziv i URL obavezni; opis, ikonica (62 u ponudi), redoslijed (zadano 0, cijeli broj do ±1.000.000) i status (zadano Nacrt) | `…/CategoryBuilderCreateContent.tsx`, `server/controllers/categories.controller.ts` |
| URL | prati naslov dok ga osoba ne promijeni; pri kucanju se kvačice, razmaci i interpunkcija sami pretvaraju; jedinstven | `shared/helpers/slug.helpers.ts` |
| Naziv kategorije | jedinstven bez razlike u velikim slovima | `server/services/categories.service.ts` |
| Statusi | Nacrt, Objavljeno, Arhivirano; isti za članak i kategoriju | `shared/constants/articles/` |
| Brisanje | trajno, uz potvrdu; brisanje kategorije ne briše članke | `server/services/articles.service.ts`, `categories.service.ts` |
| Tekst članka | blokovi u `page_content_blocks` pod ključem `articles-<slug>`; pri promjeni sluga se red seli | `server/services/articles.service.ts` |
| Stranica članka | samo blokovi; naslov i fotografija iz forme se na njoj ne prikazuju. Bez vidljivih blokova: naslov, kratki opis i poruka. Dugme „Podijeli“ samo za objavljen članak | `client/src/pages/nasi-rezultati/ArticleDetailPage.tsx` |
| Neobjavljen članak | posjetilac dobija „nije pronađeno“; ko smije uređivati vidi stranicu s napomenom o statusu i može pisati tekst prije objave | isto, `server/controllers/articles.controller.ts` |
| Zaglavlje za mreže | naslov, kratki opis, fotografija, `og:type` = `article`; opis dolazi iz forme, posebnih SEO polja nema | `server/middleware/seo-meta-middleware.ts` |
| Blok | naslov bloka (neobavezan), boja aktivne kategorije i boja linka (obje zadano `#2563eb`). Prikazuje sve objavljene kategorije, prva je izabrana; ispod opis kategorije i kartice njenih objavljenih članaka, od najstarijeg: naslov, fotografija, opis u najviše 3 reda, „Pročitaj više“ u novom tabu. Može stajati i u koloni | `client/src/components/editor/components/shared/CategoriesArticlesDisplay.tsx`, `…/blockFields/CategoriesArticlesField.tsx`, `…/constants/childBlockMap.const.ts` |

Članak se u bloku vidi samo kad je objavljen i ima bar jednu objavljenu kategoriju. Njegova stranica ne zavisi od kategorija.

## Akcije (katalog prava)

| Ključ | Šta dozvoljava |
|---|---|
| `clanci.pregled` | lista članaka i stranica neobjavljenog članka |
| `clanci.uredi` | novi članak, izmjena podataka i tekst na stranici članka |
| `clanci.obrisi` | brisanje članka |
| `clanci-kategorije.pregled` | lista kategorija |
| `clanci-kategorije.uredi` | nova kategorija i izmjena postojeće |
| `clanci-kategorije.obrisi` | brisanje kategorije |

Sve su dodjeljive (`isSystemAdminOnly: false`). Tekst članka uređuje `clanci.uredi`, a ne `javne-stranice.uredi`: članak bez teksta nije članak, a stranica „Naši rezultati“ i dalje pripada ekranu „Javne stranice“.

## Baza

Šema je u `shared/schema/articles.table.ts`, konstante u `shared/constants/article.const.ts`.

| Tabela | Kolone | Pravila |
|---|---|---|
| `article_categories` | `name`, `slug`, `description`, `icon`, `status`, `sort_order`, `version`, audit, brisanje | naziv jedinstven bez razlike u kvačicama i velikim slovima, slug jedinstven; oboje samo među neobrisanim |
| `articles` | `title`, `slug`, `short_description`, `status`, `image_id`, `image_width`, `image_height`, `version`, audit, brisanje | slug jedinstven među neobrisanim; slika ima sve tri vrijednosti ili nijednu |
| `article_category_links` | `article_id`, `category_id`, `created_at`, `created_by` | jedan red po paru; indeks po kategoriji |
| `article_pages` | `article_id`, `content`, `version`, audit | jedan red po članku, nastaje pri prvom čuvanju teksta |

Tekst je vezan za ID članka, pa promjena adrese ništa ne seli. Podaci i tekst imaju odvojene verzije: ko mijenja naslov ne smeta onome ko piše tekst.

Obrisana kategorija ostaje u `article_category_links`; upiti je preskaču, pa se ne vidi ni u listi ni u formi.

## API

| Metoda i putanja | Pristup |
|---|---|
| `GET /api/articles` | `clanci.pregled` |
| `POST /api/articles` | `clanci.uredi` |
| `GET /api/articles/:id` | `clanci.pregled` |
| `PUT /api/articles/:id` | `clanci.uredi` |
| `DELETE /api/articles/:id` | `clanci.obrisi` |
| `PUT /api/articles/:id/page` | `clanci.uredi` |
| `GET /api/article-drafts/:slug` | `clanci.pregled`; članak bilo kojeg statusa, sa sakrivenim blokovima i verzijom teksta |
| `GET /api/article-category-options` | `clanci.pregled`; sve neobrisane kategorije sa statusom, za formu i filter |
| `GET /api/article-categories` | `clanci-kategorije.pregled` |
| `POST /api/article-categories` | `clanci-kategorije.uredi` |
| `GET /api/article-categories/:id` | `clanci-kategorije.pregled` |
| `PUT /api/article-categories/:id` | `clanci-kategorije.uredi` |
| `DELETE /api/article-categories/:id` | `clanci-kategorije.obrisi` |
| `GET /api/public-articles?categoryId=` | javno; objavljeni članci objavljene kategorije, po stranicama |
| `GET /api/public-articles/:slug` | javno; samo objavljen članak, bez sakrivenih blokova |
| `GET /api/public-article-categories` | javno; objavljene kategorije po redoslijedu |

Filteri liste članaka: pretraga (naslov i adresa), kategorija, status, kreirano od–do. Liste kategorija: pretraga (naziv i adresa), status, kreirano od–do.

## Adrese stranica

| Adresa | Ko | Šta |
|---|---|---|
| `/clanci` | `clanci.pregled` | administracija članaka |
| `/clanci-kategorije` | `clanci-kategorije.pregled` | administracija kategorija |
| `/nasi-rezultati/:slug` | svi | stranica članka; ista adresa kao u starom, pa podijeljeni linkovi ostaju |

## Razlike prema starom

| Staro | Novo | Razlog |
|---|---|---|
| Tri stare uloge s istim pravom | 6 dodjeljivih akcija | odluka: ekrani se dodjeljuju osobama |
| Pretraga u browseru, bez filtera i stranica | sve u SQL-u, s filterima i stranicama | pravilo za liste |
| Lista članaka od najstarijeg | od najnovijeg | isto kao Pozivi |
| Blok učita sve članke odjednom | po 9 iz izabrane kategorije, sa stranicama | pravilo za liste; do 9 članaka izgleda isto |
| Zadnji koji sačuva prepiše tuđe | provjera verzije (409), posebno za podatke i za tekst | pravilo za istovremene izmjene |
| Trajno brisanje | `deleted_at` | pravilo za bazu |
| Tekst vezan za slug | tekst vezan za ID | nema seljenja ni izgubljenog teksta |
| Naslov, opisi i naziv bez granice | 255, 1000 i 100 znakova | svaki tekst ima granicu na serveru i u formi |
| Naziv kategorije razlikuje kvačice | „Vještine“ i „Vjestine“ su isti naziv | isto kao Banke |
| Slug smije imati više crtica zaredom | pojedinačne crtice | isto kao Pozivi; stari slugovi: dio o uvozu |
| Kategorija ima samo ikonu iz ponude | ikona ili emoji | isti izbor ikone kao u ostatku novog editora |
| Zaglavlje samo za prepoznate robote | za svakoga, uz SEO podatke na stranici članka | tako rade sve nove javne stranice; prazna polja uzimaju naslov, kratki opis i fotografiju |
| Ispod kartica nema broja članaka | stoji raspon, npr. „1–3 od 3“ | isti okvir liste kao u ostatku aplikacije |

## Zajednički kod koji se mijenja

- **Blok:** `BLOCK_TYPE.ARTICLES`, shema (među blokovima koji smiju u kolonu), `BLOCK_VIEW`, `createBlock`, `BlockSettings` (dvije boje), `COLOR_SETTINGS`, `CONTENT_COLOR` (zadana je plava iz dizajna, `#1d6491`; stara `#2563eb` na svojoj svijetloj podlozi nema dovoljan kontrast, a može se izabrati) i katalog `publicPages`. Iste fajlove mijenja i blok „Kviz“.
- **Uređivanje na stranici:** `EditablePage` i `EditableCallPage` imaju isti tok (nacrt, verzija, fokus, poruka). Članak bi bio treća kopija, pa se tok izdvaja u jednu komponentu u `public-pages/editor/`.
- **Slika u formi:** `CallImageField` i `toPageImage` (`callSql.ts`) postaju zajednički.
- **Slug:** granica i obrazac iz poziva su zajednički, a dva stara pravila ostaju: pozivi interpunkciju brišu (`slugFromTitle`), a Builder i banke je mijenjaju crticom (`dashedSlug`). Upisana adresa se pretvara kad osoba napusti polje i prije slanja.
- **SEO:** `server/http/clientPage.ts` pita i za adresu članka; `PageHead` dobija vrstu (`website` ili `article`).
- **Slanje slike:** `UPLOAD_ACTIONS` u `server/modules/images/images.routes.ts` dobija `clanci.uredi`.
- **Javne rute:** `isPublicRoute` mora prepoznati i `/nasi-rezultati/…`.

## Čeka drugi modul

- Blok „Kviz“ u tekstu članka: dolazi s kvizom.
- Blok „Forma“: dolazi s formama.
- Poglavlja Uputstva „Builder · Članci“ i „Builder · Kategorije“: s Uputstvom.
- Stranice iz Buildera (`/mob/:slug`), na kojima blok također može stajati: poseban modul.

Od prijava ne zavisi ništa. Stari kod članaka ne šalje obavijesti, pa akcija notifikacijskog centra nema.

## Uvoz starih podataka

| Stara tabela | Nova tabela | Pretvaranje |
|---|---|---|
| `categories` | `article_categories` | ikona iz naziva komponente u ključ (`BookOpen` → `book-open`); prazan opis i ikona u `null` |
| `articles` | `articles` | `cover_image_url` → slika u novom skladištu s dimenzijama; `content_page_id` se ne prenosi kao kolona |
| `article_categories` | `article_category_links` | **isti naziv, drugo značenje:** stara tabela je veza, nova je sama kategorija |
| `page_content_blocks` (red na koji članak pokazuje ili `articles-<slug>`) | `article_pages` | stari blokovi u nove vrste, HTML u stablo, slike u novo skladište, isto kao javne stranice |

- Stranica u starom prikazuje red pod ključem `articles-<slug>`. Ako `content_page_id` pokazuje na drugi red, prenosi se prikazani, osim kad je prazan.
- Redovi s `__orphan-` u ključu su sklonjeni tekstovi bez članka i ne prenose se.
- Prije uvoza provjeriti na podacima: tekst duži od novih granica, slug s dvostrukom crticom (adresa bi se promijenila) i nazivi kategorija koji se razlikuju samo u kvačicama.
- `legacy_id` se dodaje tek s uvozom.

## Koraci

1. Zajednička osnova: šema, migracija, katalog prava, adrese, API rute, ključevi grešaka.
2. Server: kategorije, pa članci (lista, forma, brisanje, tekst), pa javne rute i zaglavlje.
3. Administracija: ekrani Kategorije članaka i Članci.
4. Stranica članka s uređivanjem na mjestu.
5. Blok „Kategorije i članci“ u editoru i njegov prikaz.
6. Provjera (tsc, build, API, browser na 1280 i 390 px s testnim korisnikom), recenzenti, tehnička dokumentacija, mapa prenosa i `uvoz-podataka.md`.
