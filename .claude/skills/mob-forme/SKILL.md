---
name: mob-forme
description: Pravila za forme — obavezna polja, greška uz polje, granice kao na serveru, zavisna polja, dugme za slanje, ponašanje poslije uspjeha i greške, labele. Koristi kad praviš ili mijenjaš formu, panel s unosom, dijalog ili sheet.
---

# Forme

## Polja

- Labela iznad polja, vezana `id`/`htmlFor`; kratka, oba roda punim riječima.
- Izbor statusa, kategorije ili godine je padajući izbor.
- Datum: granice `min`/`max`; „od“ ne smije biti poslije „do“. Datum rođenja: dan, mjesec, godina.
- Tekst: `maxLength` ili brojač s istom granicom kao server.
- Bez uvodnih rečenica; napomena samo za poslovno pravilo na mjestu radnje.

## Provjera

- Forma koristi **istu zod shemu iz `shared/`** kao server (npr. react-hook-form + zodResolver).
- Greška se prikazuje **uz polje**, tekst iz `getErrorMessage(ErrorKey.X)`; na vrhu samo kratko „Popravi označena polja.“ i fokus na prvo neispravno polje.
- Zavisno polje se provjerava i šalje samo kad važi.
- Polje koje se ne smije mijenjati prikazuje se zaključano s razlogom.

## Slanje

- Dugme onemogućeno dok traje slanje; nema duplog slanja.
- Uspjeh: kratka poruka, forma se zatvori ili očisti, upiti se invalidiraju.
- Greška sa servera: poruka ključa, unos ostaje.

## Provjera prije završetka

- [ ] svako obavezno polje ima grešku uz polje
- [ ] ista shema i granice kao server
- [ ] dugme onemogućeno dok traje slanje
- [ ] uspjeh čisti formu i osvježava podatke; greška čuva unos
