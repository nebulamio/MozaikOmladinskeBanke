---
name: mob-arhitektura
description: Arhitektura i kvalitet koda — samo ono što treba sada (YAGNI), slojevi (ruta → controller → servis → repozitorij), smjer zavisnosti, SOLID, design patterni, ništa hardkodirano, konstante i enumi u shared/, mali fajlovi, bez dupliranja. Koristi prije i tokom pisanja bilo kojeg novog modula, servisa, komponente ili refaktora.
---

# Arhitektura: kod koji traje i lako se nadograđuje

## Samo ono što treba sada (YAGNI)

Dodaje se **samo ono što trenutni korak plana stvarno koristi**. To što nešto postoji u starom sistemu ili će „možda trebati kasnije“ nije razlog da uđe sada.

- Nema tabela, kolona, ruta, konstanti, akcija u katalogu, paketa, zavisnosti (npm paketa), konfiguracije ni komponenti „za kasnije“.
- Nema generičkih slojeva i apstrakcija za buduće slučajeve; apstrakcija nastaje kad je stvarno potrebna.
- Kad dođe korak koji nešto treba, tada se dodaje, s migracijom i kodom za taj korak (npr. `legacy_id` kolone tek s uvozom starih podataka; interesovanja tek kad dođe taj ekran).
- Dizajn ostaje otvoren za nadogradnju (redovi umjesto kolona, jasne granice modula), ali se ne gradi unaprijed.
- Ako misliš da nešto treba ranije, predloži korisnici s razlogom; ne dodaj sam.

## Slojevi (server)

| Sloj | Radi | Ne radi |
|---|---|---|
| `routes` | putanja, izjava akcije, middleware | logiku |
| `controller` | parsira ulaz shemom, zove servis, vraća odgovor | SQL, poslovna pravila |
| `service` | poslovna pravila, transakcije, poziva repozitorije i `notify` | HTTP (`req`, `res`) |
| `repository` | Drizzle upiti, opseg u SQL-u | poslovna pravila |

- Zavisnosti idu samo nadolje. Servis ne zna za Express; repozitorij ne zna za servis.
- Modul = folder po domeni (`server/modules/auth/…`, `client/src/modules/auth/…`), ne po tehničkom tipu kroz cijelu aplikaciju.
- Ugovori između FE i BE (sheme, tipovi, konstante, katalog prava) žive samo u `shared/`.

## Principi

- **SOLID:** jedna odgovornost po fajlu i funkciji; proširenje novim fajlom, ne granama `if` po vrsti; zavisi od interfejsa, ne od konkretne implementacije (npr. `EmailSender` interfejs, Brevo implementacija).
- **DRY, ali bez prerane apstrakcije:** apstrakcija tek kad se isto pojavi treći put.
- **Patterni koje koristimo:** repository, service, strategy (npr. vrsta granta, kanal obavijesti), factory za greške, adapter za vanjske servise (npr. Brevo), registry za katalog akcija i obavijesti. Ne uvodi pattern bez stvarne potrebe.
- **Konfiguracija** samo kroz jedan validiran `env` modul (zod nad `process.env`); aplikacija ne starta bez obaveznih varijabli.

## Ništa hardkodirano

- Statusi, vrste, uloge tima, ključevi akcija, rute API-ja, granice, veličine stranica, trajanja (npr. kod važi 15 min) → konstante u `shared/constants/` s jasnim imenom i jedinicom (`VERIFICATION_CODE_TTL_MINUTES`).
- Tekst u UI je u komponentama ili mapi poruka, ne u servisu; greške kroz ErrorKey.
- Nema „voodoo“ brojeva: svaki broj ima ime i razlog.
- Poređenje statusa samo preko konstante ili enuma; `switch` nad enumom je iscrpan (`satisfies never` u `default`).

## Veličina i imena

- Fajl ~200 linija je gornja granica za razmišljanje; veći se dijeli po odgovornosti.
- Imena govore šta stvar jeste ili radi; bez skraćenica osim domenskih (OB, OOG).
- Komentar objašnjava **zašto**, ne šta.

## Provjera prije završetka

- [ ] svaki sloj radi samo svoje; nema SQL-a u controlleru ni `req` u servisu
- [ ] nema literala za statuse, granice, rute i trajanja
- [ ] ugovori FE/BE samo iz `shared/`
- [ ] nema dupliranog koda koji već postoji u drugom modulu
- [ ] sve što je dodano koristi trenutni korak plana; ništa „za kasnije“
