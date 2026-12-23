---
name: mob-prava
description: Model pristupa novog MOB-a — katalog ekrana i akcija, paketi, pojedinačne akcije, osoba × banka × godina, vrsta granta (narandžasti/plavi), 4 uloge tima koje samo sužavaju, can() i /moj-pristup. Koristi kad dodaješ ekran, akciju, rutu, provjeru pristupa ili admin ekran za prava.
---

# Prava

## Model

- **Pristup = osoba × banka × godina + osoba × ekran × akcija.** Ništa drugo ne daje pristup.
- **Katalog** (`shared/access/catalog.ts`): modul → ekran → akcije. Ključ akcije je stabilan (`korisnici.pregled`) i nikad se ne preimenuje; akcija koja nestane označava se neaktivnom. Akcija na grant ekranu ima dozvoljene vrste (`orange`, `blue`).
- **Paket:** imenovan skup akcija s vrstama granta, bez banke i godine. Izmjena paketa važi odmah za sve koji ga imaju. „Korisnička zona“ je automatski paket.
- **Samo system admin:** ekran s `isSystemAdminOnly: true` u katalogu („Korisnici“, „Paketi“, „Osobe i ekrani“) ne može u paket ni pojedinačno osobi. Sheme, forme i upiti koriste `GRANTABLE_*` / `isGrantableAction`. Admin se prepoznaje po `users.is_system_admin` (samo seed) i uvijek ima tačno `SYSTEM_ADMIN_ACTION_KEYS`; paketi na njega ne utiču.
- **Pojedinačne akcije** idu preko paketa; efektivni pristup je unija.
- **Uloge tima banke** (asistent, koordinator, voditelj, savjetnik) postoje za Razvoj. Pravilo u kodu smije **suziti** već dodijeljenu akciju po ulozi, nikad je dati.
- Komisija, OOG, OB admin, referent… **nisu uloge**; to su paketi.
- „Promjena statusa“ dozvoljava bilo koji status koji tok trenutno nudi; tok i uslovi stanja (npr. 2 ocjene) gledaju prijavu, ne osobu.

## Kod

- `can(userId, anyOf)` vraća `boolean`; jedina funkcija odluke. Opseg banke i godine dolazi s modulom Banke, vrsta granta s prvim grant ekranom.
- Liste koriste helper koji vraća dozvoljene banke i godine za akciju i ide u SQL WHERE.
- Svaka ruta izjavljuje akciju; ruta bez izjave ruši start servera.
- `GET /moj-pristup` je jedini izvor za FE (sidebar, dugmad).
- Promjene prava se upisuju u audit.
- Nikad `if (role === …)` za pristup; nikad provjera ekrana na serveru (server provjerava akciju).

## Nova akcija ili ekran

1. Dodaj u katalog (mali zaseban PR).
2. Ruta izjavljuje akciju; servis i SQL poštuju opseg.
3. FE sakriva po `/moj-pristup`.
4. Akciju ekrana s `isSystemAdminOnly` system admin ima odmah, a svima ostalima se dodjeljuje. Ostale akcije system admin **nema**.

## Provjera prije završetka

- [ ] akcija postoji u katalogu i izjavljena je na ruti
- [ ] nema provjere uloge koja daje pristup
- [ ] opseg banka/godina/vrsta u SQL-u
- [ ] FE skriva iz `/moj-pristup`, ne iz vlastite logike
