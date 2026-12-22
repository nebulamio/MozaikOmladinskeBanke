---
name: mob-api
description: Dizajn REST API-ja — imena resursa, HTTP metode i statusi, jedan oblik odgovora i greške, paginacija i filteri, izjava akcije na ruti, rute kao konstante u shared/. Koristi kad dodaješ ili mijenjaš endpoint ili FE poziv.
---

# API

## Rute

- Resursi u množini, kebab-case: `/api/packages`, `/api/packages/:id/actions`. Glagol samo za radnju koja nije CRUD: `POST /api/auth/verify-email`.
- Sve putanje su konstante u `shared/constants/apiRoutes.const.ts`; FE i server koriste iste.
- Svaka ruta izjavljuje akciju iz kataloga ili `public: true`.

## Metode i statusi

| Metoda | Upotreba | Uspjeh |
|---|---|---|
| GET | čitanje, bez promjene | 200 |
| POST | kreiranje ili radnja | 201 za kreiranje, 200 za radnju |
| PATCH | djelimična izmjena | 200 |
| DELETE | brisanje ili arhiviranje | 204 |

Greške: skill `mob-error-key`.

## Oblik odgovora

- Jedan zapis: objekat zapisa.
- Lista: `{ items, total, page, pageSize }`; parametri `page`, `pageSize` (gornja granica iz konstante), `q`, filteri, `sort`.
- Greška: `{ error, errorKey }` (+ `fields` za greške po polju).
- Datumi kao ISO string; novac kao string ili cijeli broj, nikad float.
- Odgovor vraća samo polja koja pozivalac smije vidjeti; nikad `password_hash`, tokeni ni interna polja.

## FE

- Pozivi kroz jedan API klijent i TanStack Query hookove po modulu; ključevi upita su konstante (`queryKeys.packages.list(params)`).
- Poslije izmjene invalidira se tačno ono što se promijenilo.

## Provjera prije završetka

- [ ] ruta iz konstante, s izjavljenom akcijom
- [ ] ulaz kroz zod shemu; lista paginirana u SQL-u
- [ ] odgovor ne otkriva osjetljiva polja
