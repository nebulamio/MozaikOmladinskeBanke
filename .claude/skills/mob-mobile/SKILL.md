---
name: mob-mobile
description: Pravila za mobilni prikaz — sve funkcije na mobitelu, bez bočnog skrola, paneli, tabele, filteri, podmeniji. Koristi kad praviš ili mijenjaš ekran, panel, tabelu, filtere ili formu, i kad provjeravaš ekran u browseru.
---

# Mobilni prikaz

- Svaki ekran radi na 390 px sa **svim funkcijama**.
- Stranica nikad ne skrola bočno; široka tabela je u svom okviru s `overflow-x-auto`.
- Flex i grid djeca s tekstom imaju `min-w-0`; redovi `flex-wrap`; grid je jedna kolona ispod `sm:`.
- Nema fiksnih širina većih od ekrana; dugi nazivi `truncate` ili `line-clamp`.
- Filteri se slažu jedan ispod drugog; podstavke i tabovi imaju mobilni meni.
- Paneli i dijalozi staju u ekran, imaju svoj skrol, dugmad u podnožju vidljiva.
- Mete za prst oko 40 px; ništa ne zavisi samo od hovera.

## Provjera u browseru

Puppeteer skripta u scratchpadu (ne u repou), viewport `{ width: 390, height: 844, isMobile: true }`, samo dev baza i testni nalozi:

```js
const overflow = await p.evaluate(() => document.documentElement.scrollWidth > window.innerWidth); // mora biti false
```

Otvori panel ili formu i ponovi; napravi snimak i pogledaj ga.

## Provjera prije završetka

- [ ] nema bočnog skrola na 390 px
- [ ] sve funkcije dostupne na mobitelu
- [ ] snimak pogledan
