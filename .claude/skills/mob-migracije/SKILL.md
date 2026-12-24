---
name: mob-migracije
description: Tačni koraci za Drizzle migracije, proba na lokalnoj pa zajednička testna baza — generisanje, pregled SQL-a, pokretanje, šta je zabranjeno. Koristi samo kad korisnica traži migraciju ili pokretanje migracija.
disable-model-invocation: true
---

# Migracije (Drizzle → lokalna proba → zajednička testna baza)

Migracija = fajl koji mijenja **strukturu** baze. Ne prenosi podatke.

## Koraci (redom, bez preskakanja)

1. Provjeri da `DATABASE_URL` u `.env` pokazuje na probnu bazu: **`localhost`** ili zasebnu Neon granu koju je vlasnica navela (gledaj samo host i naziv baze, bez ispisivanja lozinke). `.env` obično vodi na zajedničku bazu `mob-test`: tada stani i zatraži adresu probne baze.
2. Izmijeni šemu u `shared/schema/`; prođi skill `mob-baza`.
3. `npx drizzle-kit generate --name <kratak_opis>` → pročitaj generisani SQL cijeli.
4. U SQL-u provjeri: nema neželjenog `DROP`, preimenovanje nije generisano kao drop + add, novi `NOT NULL` na postojećoj tabeli ima default ili korak popunjavanja, indeksi na velikim tabelama `CONCURRENTLY` gdje je moguće.
5. `npx drizzle-kit migrate` na probnoj bazi.
6. `npm run check` i `npm run build`.
7. Agent `db-schema-reviewer` nad izmjenom.
8. Kad je kod spojen u zajedničku granu, vlasnica pokreće `CONFIRM_DATABASE=mob-test npm run db:migrate` na zajedničkoj bazi i javi ostalima da povuku kod. Agent to radi samo ako ona izričito traži za tu bazu; prije toga provjeri host i naziv baze.

## Zabranjeno

- Pokretanje migracija na zajedničkoj testnoj bazi bez izričitog zahtjeva vlasnice, ili prije nego je kod spojen. Produkciju pokreće samo ona.
- `drizzle-kit push` (zaobilazi historiju migracija).
- Ručno mijenjanje već primijenjene migracije; ispravka je nova migracija.
- Ručni SQL u bazi mimo migracija.
