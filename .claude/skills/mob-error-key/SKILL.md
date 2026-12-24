---
name: mob-error-key
description: Pravila za greške — ErrorKey na serveru, bosanske poruke na FE. Koristi kad dodaješ ili mijenjaš throw, odgovor API-ja s greškom, zod poruku, prikaz greške ili toast greške.
---

# Greške: ErrorKey (engleski ključ) → bosanska poruka na FE

## Server

- Greška ide kroz jednu klasu `AppError(englishMessage, status, ErrorKey.X)`; modul smije imati male fabrike (`notFound(ErrorKey.X)`, `forbidden(...)`, `conflict(...)`).
- Handler rute ide kroz zajednički wrapper; globalni error middleware vraća `{ error, errorKey }`. Nikad ručno `res.status(400).json({ message })`.
- **Nikad bosanski tekst u odgovoru API-ja**, nikad `throw new Error(...)` koji stiže do korisnika.
- Greška baze (unique, check, FK) se prevodi u ErrorKey, ne curi kao 500.
- Status: 400 neispravan unos · 401 nije prijavljen · 403 nema pravo · 404 ne postoji ili nije u opsegu · 409 konflikt stanja · 429 previše pokušaja.

## Ključevi

- Ključevi su u `shared/constants/errorKeys.const.ts`, grupisani po modulu (`ErrorKey.AUTH.CODE_EXPIRED: "AUTH_CODE_EXPIRED"`). Engleski, UPPER_SNAKE, prefiks grupe.
- Prvo potraži postojeći ključ; ne pravi duplikat.
- U kodu uvijek `ErrorKey.X`, nikad string literal.
- Zod poruke su ErrorKey vrijednosti: `z.string().min(1, ErrorKey.AUTH.EMAIL_REQUIRED)`.

## FE

- Svaki ključ ima poruku u katalogu `errors` za svaki jezik (`client/src/i18n/locales/bs/errors.ts` je izvor, `en/errors.ts` mora imati iste ključeve). Nedostajuća poruka ruši tsc. Brojevi u poruci idu kroz `{{ime}}` iz `client/src/i18n/interpolationDefaults.ts`.
- Poruka kaže šta nije u redu i šta uraditi; oba roda punim riječima.
- Prikaz samo kroz helper (`getApiErrorMessage(body)`, `getErrorMessage(ErrorKey.X)`); nikad `error.message` sa servera, nikad hardkodiran tekst.
- Greška mreže ima svoju poruku.

## Provjera prije završetka

- [ ] svaki novi ključ je u `errorKeys.const.ts` i ima poruku
- [ ] nijedan odgovor nema bosanski tekst niti grešku bez `errorKey`
- [ ] status kod odgovara značenju
