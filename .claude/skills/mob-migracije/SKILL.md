---
name: mob-migracije
description: Tačni koraci za Drizzle migracije na lokalnoj bazi — generisanje, pregled SQL-a, pokretanje, šta je zabranjeno. Koristi samo kad korisnica traži migraciju ili pokretanje migracija.
disable-model-invocation: true
---

# Migracije (Drizzle → lokalna baza)

Migracija = fajl koji mijenja **strukturu** baze. Ne prenosi podatke.

## Koraci (redom, bez preskakanja)

1. Provjeri da `DATABASE_URL` u `.env` pokazuje na **`localhost`** (samo host i naziv baze, bez ispisivanja lozinke). Ako nije lokalna baza, stani i javi.
2. Izmijeni šemu u `shared/schema/`; prođi skill `mob-baza`.
3. `npx drizzle-kit generate --name <kratak_opis>` → pročitaj generisani SQL cijeli.
4. U SQL-u provjeri: nema neželjenog `DROP`, preimenovanje nije generisano kao drop + add, novi `NOT NULL` na postojećoj tabeli ima default ili korak popunjavanja, indeksi na velikim tabelama `CONCURRENTLY` gdje je moguće.
5. `npx drizzle-kit migrate` na lokalnoj bazi.
6. `npx tsc --noEmit` i `npm run build`.
7. Agent `db-schema-reviewer` nad izmjenom.

## Zabranjeno

- Pokretanje migracija na bilo kojoj bazi osim lokalne (testno okruženje i produkciju pokreće korisnica).
- `drizzle-kit push` (zaobilazi historiju migracija).
- Ručno mijenjanje već primijenjene migracije; ispravka je nova migracija.
- Ručni SQL u bazi mimo migracija.
