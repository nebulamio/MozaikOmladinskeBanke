# Mozaik omladinske banke

Pravila rada: `CLAUDE.md`. Plan: `docs/plan/`.

## Lokalno pokretanje

Treba: Node 22.12+, Postgres 16 na `localhost`.

1. `npm install`
2. Napravi svoju lokalnu bazu: `createdb mozaik_mob`
3. Kopiraj `.env.example` u `.env` i popuni (`NODE_ENV=development`).
4. `npm run dev` → aplikacija na `PORT` iz `.env`.

## Komande

| Komanda | Šta radi |
|---|---|
| `npm run dev` | server + Vite (HMR) na jednom portu |
| `npm run check` | tsc za server, klijent i shared (svaki sa svojim tipovima) |
| `npm run build` | klijent u `dist/public`, server u `dist/index.js` |
| `npm start` | pokreće build u produkcijskom načinu |
| `npm run db:generate -- --name <opis>` | nova migracija iz `shared/schema/` |
| `npm run db:migrate` | primijeni migracije na bazu iz `.env` |

Na svakom PR-u CI pokreće `check` i `build`.
