# Mozaik omladinske banke

Pravila rada: `CLAUDE.md`. Plan: `docs/plan/`.

## Lokalno pokretanje

Treba: Node 22.12+. Baza i skladište fajlova su zajednički, na Neonu.

1. `npm install`
2. Kopiraj `.env.example` u `.env` i popuni (`NODE_ENV=development`). `DATABASE_URL`, `HMAC_SECRET`, `AWS_*` i `FILE_STORAGE_BUCKET` su isti kod svih i dijele se samo kroz password manager.
3. `npm run dev` → aplikacija na `PORT` iz `.env`.

Na zajedničkoj bazi se ne pokreću `db:migrate` i `db:seed`; bez potvrde ih i same komande odbijaju. Migracije pokreće vlasnica kad je kod spojen, i kad se promijeni katalog akcija ili početni tekst šablona: `CONFIRM_DATABASE=mob-test npm run db:migrate`. Kod stariji od 24.12.2026 se ne pokreće na zajedničkoj bazi: pri startu bi svima isključio novije akcije i vratio stare šablone.

Bez `BREVO_API_KEY` se u razvoju ne šalje nijedan email: kod se ispiše u konzoli servera.

## Lokalna baza za probu migracija

Za novu migraciju ili kod koji još nije spojen koristi svoj Postgres 16 na `localhost`:

1. Napravi bazu s bosanskim pravilima za slova (bez toga pretraga i sortiranje ne rade za č, ć, š, ž, đ):
   `createdb --template=template0 --encoding=UTF8 --locale-provider=icu --icu-locale=bs mozaik_mob`
2. U `.env` privremeno upiši adresu te baze u `DATABASE_URL`, te `SYSTEM_ADMIN_EMAIL` i `SYSTEM_ADMIN_PASSWORD`.
3. `npm run db:migrate`, pa `npm run db:seed` → tabele, system admin i lista blokiranih email domena.
4. Poslije probe vrati zajedničku adresu u `DATABASE_URL`. Slike iz probe idu u zajednički bucket.

## Komande

| Komanda | Šta radi |
|---|---|
| `npm run dev` | server + Vite (HMR) na jednom portu |
| `npm run check` | tsc za server, klijent i shared (svaki sa svojim tipovima) |
| `npm test` | testovi iz `tests/` |
| `npm run build` | klijent u `dist/public`, server u `dist/index.js` |
| `npm start` | pokreće build u produkcijskom načinu |
| `npm run db:generate -- --name <opis>` | nova migracija iz `shared/schema/` |
| `npm run db:migrate` | primijeni migracije na bazu iz `.env` i uskladi katalog akcija i šablone s kodom |
| `npm run db:seed` | početni podaci; ponovno pokretanje ništa ne duplira |

Na svakom PR-u CI pokreće `check`, `test` i `build`, pa na praznoj bazi provjerava migracije i seed.
