---
name: mob-validacija
description: Pravila za BE i FE validaciju, prava i opseg podataka — zod sheme iz shared/, izjava akcije na ruti, opseg u SQL-u, iste granice na serveru i FE. Koristi kad praviš ili mijenjaš endpoint, servis, shemu, upit liste ili ekran koji šalje ili prikazuje podatke.
---

# Validacija i prava: server je izvor istine, FE ponavlja ista pravila

## Ulaz

- Body, query i params svakog endpointa parsira **zod shema iz `shared/`**; nema čitanja `req.body.x` bez sheme.
- Brojevi, datumi, enumi, dužine i liste imaju granice; granice su **konstante u `shared/`** koje koristi i FE.
- Tipovi se izvode iz shema (`z.infer`) i Drizzle šeme, ne pišu se ručno dvaput.

## Prava i opseg

- Ruta izjavljuje akciju iz kataloga; provjera ide kroz `can()` (skill `mob-prava`).
- FE samo sakriva ili onemogućava, iz istog `/moj-pristup`. Skriveno dugme bez provjere na serveru je greška, i obrnuto.
- **Opseg je u SQL-u** (WHERE po bankama i godinama iz pristupa). Tuđi ID vraća 404, nikad tuđe podatke.

## Poslovna pravila

- Pravilo stanja je u servisu; kad zavisi od stanja reda, u transakciji (`SELECT … FOR UPDATE`).
- Lista izbora na FE puni se istim pravilom kojim server provjerava upis.
- Statusi i vrste se porede samo preko konstanti ili enuma.

## Liste

- `page`, `pageSize`, filteri, pretraga i sortiranje idu u SQL; `pageSize` ima gornju granicu iz konstante.
- Pretraga ide po stvarnim kolonama; svaka kolona s datumom ima filter od–do.

## Datoteke

- Server provjerava veličinu i vrstu po sadržaju; FE iste granice prije slanja.

## Provjera prije završetka

- [ ] svaki endpoint ima shemu za sav ulaz i izjavljenu akciju
- [ ] opseg u SQL-u; tuđi ID vraća 404
- [ ] iste granice i iste liste izbora na FE i serveru
- [ ] nema string literala za statuse; nema filtriranja liste na FE
