---
name: mob-baza
description: Dizajn Postgres šeme kroz Drizzle — imena, ključevi, strani ključevi i ON DELETE, indeksi, unique, CHECK, lookup tabele umjesto enum kolona gdje treba, audit kolone, samo tabele i kolone koje trenutni korak koristi, skalabilnost i proširivost. Koristi kad dodaješ ili mijenjaš tabelu, kolonu, indeks ili relaciju.
paths: shared/schema/**, server/db/**, migrations/**
---

# Šema baze: skalabilna, ponovo upotrebljiva, laka za nadogradnju

## Prije nove tabele

1. Postoji li već tabela koja to može nositi (generička relacija, postojeći lookup)? Ne pravi paralelnu strukturu.
2. Ko čita i ko piše? Koji upiti će biti najčešći (filteri, sortiranje, paginacija)? Indeksi se prave za njih.
3. Koliko redova za 5 godina (osobe × banke × godine)? Ako raste brzo, planiraj indekse i arhiviranje odmah.

## Konvencije

- Tabele i kolone `snake_case`, tabele u množini (`users`, `package_actions`); TS nazivi `camelCase`.
- Primarni ključ `id` (`integer generated always as identity`); javni identifikator prema FE ne otkriva redoslijed kad je osjetljiv (dodaj `public_id uuid` gdje treba).
- Tabela s podacima koje ljudi unose i mijenjaju: `...auditColumns()` (`created_at`, `created_by`, `updated_at`, `updated_by`) iz `shared/schema/audit.ts`. Ako se može obrisati: i `...softDeleteColumns()` (`deleted_at`, `deleted_by`), jedinstvenost kao djelimični unique indeks `WHERE deleted_at IS NULL`. Dnevnici imaju `created_at` i `user_id`; tehničke tabele kratkog vijeka (sesije, kodovi, brojači) samo rokove i čišćenje.
- Vrijeme uvijek `timestamptz`; datum bez vremena `date` (npr. datum rođenja).
- Novac `numeric(14,2)` ili cijeli broj u najmanjoj jedinici, nikad `float`.
- Samo tabele i kolone koje trenutni korak koristi (skill `mob-arhitektura`, YAGNI). `legacy_id` i ostalo za uvoz starih podataka dodaje se tek s uvozom, u njegovoj migraciji.

## Integritet

- Svaka veza je pravi strani ključ s namjernim `ON DELETE` (`cascade` samo za podatke koji ne žive bez roditelja; inače `restrict`).
- Poslovna jedinstvenost je `unique` u bazi, ne samo provjera u kodu (npr. jedna uloga u timu po osobi, banci i godini).
- Granice i dozvoljene vrijednosti i kao `CHECK` u bazi, iz istih konstanti kao zod.
- Brisanje: ako historija ili audit treba red, koristi `archived_at`/status umjesto brisanja.

## Vrijednosti iz skupa

- Mali, stabilan skup koji mijenja samo kod (npr. status sesije) → `text` + `CHECK` nad konstantama iz `shared/` ili Postgres enum; vrijednosti iz konstante.
- Skup koji admin ili podaci proširuju (paketi, banke, kategorije) → lookup tabela sa stranim ključem.
- Nikad slobodan tekst za nešto što se filtrira.

## Indeksi

- Indeks na stranom ključu po kojem se upituje ili čiji se roditelj fizički briše, i na kolonama po kojima liste filtriraju i sortiraju; složeni indeks u redoslijedu upita. Audit kolone (`created_by`, `updated_by`, `deleted_by`) nemaju indeks: osobe se ne brišu fizički i po njima se ne traži.
- Pretraga po tekstu: `lower(...)` indeks ili `pg_trgm` kad treba „sadrži“.
- Bez indeksa „za svaki slučaj“; svaki ima upit koji ga koristi.

## Proširivost

- Model mora primiti novu banku, godinu, modul, vrstu granta ili akciju **bez izmjene šeme** (redovi, ne kolone).
- JSONB samo za stvarno nestrukturirane podatke (npr. metapodaci događaja), nikad za nešto po čemu se filtrira ili ima pravila.

## Provjera prije završetka

- [ ] imena po konvenciji; audit kolone; `timestamptz`
- [ ] FK s namjernim `ON DELETE`; unique i CHECK za poslovna pravila
- [ ] indeksi za FK i stvarne upite liste
- [ ] nema tabela ni kolona „za kasnije“
- [ ] nova vrijednost domene = novi red, ne nova kolona
