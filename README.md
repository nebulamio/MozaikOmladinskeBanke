# Mozaik omladinske banke

Pravila rada: `CLAUDE.md`. Plan: `docs/plan/`.

## Lokalno pokretanje

Treba: Node 22.12+, Postgres 16 na `localhost`.

1. `npm install`
2. Napravi svoju lokalnu bazu s bosanskim pravilima za slova (bez toga pretraga i sortiranje ne rade za č, ć, š, ž, đ):
   `createdb --template=template0 --encoding=UTF8 --locale-provider=icu --icu-locale=bs mozaik_mob`
3. Kopiraj `.env.example` u `.env` i popuni (`NODE_ENV=development`).
4. `npm run db:migrate` → tabele u tvojoj bazi.
5. Upiši `SYSTEM_ADMIN_EMAIL` i `SYSTEM_ADMIN_PASSWORD` u `.env`, pa `npm run db:seed` → system admin i lista blokiranih email domena.
6. `npm run dev` → aplikacija na `PORT` iz `.env`.

Bez `BREVO_API_KEY` se u razvoju ne šalje nijedan email: kod se ispiše u konzoli servera.

## Komande

| Komanda | Šta radi |
|---|---|
| `npm run dev` | server + Vite (HMR) na jednom portu |
| `npm run check` | tsc za server, klijent i shared (svaki sa svojim tipovima) |
| `npm test` | testovi iz `tests/` |
| `npm run build` | klijent u `dist/public`, server u `dist/index.js` |
| `npm start` | pokreće build u produkcijskom načinu |
| `npm run db:generate -- --name <opis>` | nova migracija iz `shared/schema/` |
| `npm run db:migrate` | primijeni migracije na bazu iz `.env` |
| `npm run db:seed` | početni podaci; ponovno pokretanje ništa ne duplira |

Na svakom PR-u CI pokreće `check`, `test` i `build`, pa na praznoj bazi provjerava migracije i seed.
