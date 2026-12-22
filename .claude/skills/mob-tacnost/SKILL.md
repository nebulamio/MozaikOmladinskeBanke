---
name: mob-tacnost
description: Svaka tvrdnja o MOB aplikaciji (novoj ili staroj) mora biti potkrijepljena kodom. Koristi uvijek kad pišeš ili mijenjaš nešto što opisuje kako aplikacija radi — plan, dokument, dijagram, opis baze, odgovor „ko šta može“, „šta se upisuje“, „kako je radilo u starom sistemu“, izvještaj o nalazima.
---

# Tačnost: sve što napišeš mora biti istina i dokazivo kodom

Ne pišeš ništa o ponašanju aplikacije što nisi provjerio u kodu ili bazi u ovoj sesiji. Prototip, plan, specifikacija, memorija, raniji dokument ili „logično je da“ **nisu dokaz**.

- **Nova aplikacija:** izvor je ovaj repo.
- **Stari sistem:** izvor je `/Users/mersedaspahic/Projects/MOB/OmladinskeBanke` (samo čitanje). Kad nešto prenosimo, prvo pročitaj kako je tamo stvarno urađeno.

## Šta se provjerava i gdje

| Tvrdnja | Gdje se provjerava |
|---|---|
| Ko smije radnju | izjava akcije na ruti, katalog prava u `shared/`, `can()` i pravila koja sužavaju |
| Šta korisnik popunjava i granice | FE forma + zod shema u `shared/` + provjere u servisu i CHECK u bazi; ako se razlikuju, navedi stvarnu granicu i prijavi neusklađenost |
| Šta se upisuje u bazu | stvarni insert/update u servisu ili repozitoriju, ne šema tabele |
| Odakle kolona dobija vrijednost | **Forma** (FE je stvarno šalje) · **Server** (računa backend) · **Drugi dio aplikacije** |
| Zadane vrijednosti i stanja | konstante i `default` u šemi, ne pretpostavka |

## Pravila pisanja

1. Svaka rečenica o ponašanju ima izvor (`putanja:linija`); u tekstu za klijenta izvor ne ispisuješ, ali ga imaš.
2. Ne generalizuj („uvijek“, „sve uloge“, „automatski“) preko onoga što je provjereno.
3. Nisi provjerio? Provjeri ili jasno napiši „nije provjereno“.
4. Neusklađenost u kodu ne prikrivaj: napiši stvarno ponašanje i prijavi nalaz.
5. Kad korisnica ispravi jednu tvrdnju, provjeri ostatak istog teksta istim postupkom.

## Provjera prije završetka

- [ ] svaka tvrdnja ima izvor iz ove sesije
- [ ] ništa nije preuzeto iz plana, prototipa ili memorije bez provjere
- [ ] neusklađenosti prijavljene korisnici
