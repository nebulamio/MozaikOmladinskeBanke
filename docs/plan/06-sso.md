# Vanjska prijava, registracija i odjava (SSO za partnere)

**Na čekanju (23.12.2026):** prvo se s klijentom provjerava da li SSO još uvijek treba. Do tada se ništa ne radi.

Prijedlog, nije potvrđen. Ako ostane potreban, prenosi se kao u starom sistemu. Staro stanje je provjereno u kodu na `origin/development`, commit `82c0051f8`; stvarni redovi u staroj tabeli partnera nisu pregledani.

## 1. Kako radi u starom sistemu

MOB je mjesto prijave, a partner je druga aplikacija koja osobu šalje kod nas i dobija je nazad prijavljenu.

| Tok | Šta se desi |
|---|---|
| Prijava: `/external/login?partner=<kod>&returnUrl=<adresa>` | Prijavljena osoba odmah ide partneru sa `sso_token` u adresi. Neprijavljena prvo ide na prijavu, pa nazad u isti tok |
| Registracija: `/external/register?partner=<kod>&returnUrl=<adresa>` | Isto, samo neprijavljena osoba ide na registraciju; poslije potvrde emaila i onboardinga vraća se u tok prijave |
| Odjava: `/external/logout?partner=<kod>&redirectUrl=<adresa>`; `/api/external/logout` preusmjerava na nju | Gasi prijavu u MOB-u i vraća osobu partneru |
| Provjera tokena: `GET /api/external/sso/validate?token=…`, zaglavlje `X-Partner-Key` | Server partnera dobije svježe podatke osobe. Granica: 200 zahtjeva u 15 min po IP-u |

- **Token:** JWT (HS256) potpisan tajnom partnera, traje 5 minuta. Sadrži `userId`, `email`, `name`, `partnerId`, `gender`, `birthYear`, `city`, `phoneNumber` i `obRoles` (`bankId`, `bankName`, `position`, `role`) za tekuću godinu.
- **Gdje se osoba vraća:** na `returnUrl` samo ako je na istoj domeni kao partner. Inače na `sso_landing_url`, a ako ga nema, na `redirect_url`.
- **Partneri:** tabela `external_partners`. Ekrana za njih nema i nijedan kod ih ne upisuje, znači unose se direktno u bazu. `external_user_sync_log` ne koristi nijedan kod.

Izvor: `server/routes/externalIntegration.routes.ts`, `server/controllers/externalIntegration.controller.ts`, `server/services/externalIntegration.service.ts`, `client/src/pages/external/`, `client/src/lib/safe-redirect.ts`.

## 2. Šta ostaje potpuno isto

Partner ima svoj kod koji zavisi od ovoga, pa se ne mijenja ništa što on vidi:

- adrese `/external/...` i `/api/external/...` s istim parametrima, iako su ostale adrese stranica na bosanskom;
- oblik odgovora `{ success, user }` odnosno `{ success, error }` i isti statusi na `sso/validate`, iako ostatak API-ja ima svoj oblik;
- sadržaj, potpis i trajanje tokena;
- stare vrijednosti uloga (`ob_asistent`, `ob_koordinator`, `ob_voditelj`, `ob_savjetnik`). Pretvaraju se iz `TEAM_ROLE` samo na ovom mjestu.

## 3. Šta se mijenja

| Staro | Novo | Zašto |
|---|---|---|
| Browser sastavlja konačnu adresu s tokenom | Sastavlja je server i vraća gotovu | Provjera domene je na serveru, na jednom mjestu |
| Javna lista svih partnera (`/api/external/partners`) | Ne prenosi se, osim ako je partner koristi | U starom je zove samo naš FE |
| API ključ partnera otvoren u bazi | Samo SHA-256 heš, kao kod sesija | Ko dođe do baze, nema ključ |
| Tajna za potpis otvorena u bazi | Šifrirana (AES-256-GCM), ključ u `.env` | Treba nam za potpisivanje, pa ne može biti heš |
| `sso/validate` ne gleda stanje računa | Suspendovana ili obrisana osoba se odbija | Suspenzija mora važiti i kod partnera |
| Engleske poruke na ekranima | Tekst iz kataloga `bs` i `en` | Pravilo projekta |

`position` se u novom sistemu ne čuva (odluka u `05-banke.md`), pa partner dobija `null`; staro polje to već dozvoljava. Ostale stare uloge (npr. komisija) više ne postoje, pa ih partner neće dobijati.

## 4. Baza

`external_partners`: `id`, `name`, `code` (jedinstven), `api_key_hash` (jedinstven), `shared_secret_encrypted`, `redirect_url`, `sso_landing_url`, `is_active` i audit kolone. Ne prenose se `default_role`, `default_permission` ni `external_user_sync_log`, jer ih nijedan kod ne koristi.

Partner se unosi skriptom (`npm run partner:add`), jer ni stari sistem nema ekran.

## 5. Koraci

| # | Šta | Gotovo kad |
|---|---|---|
| 1 | Povratna adresa kroz prijavu, registraciju, potvrdu emaila i novu lozinku; samo putanja unutar aplikacije | osoba poslije potvrde emaila stigne na traženu stranicu; tuđa adresa se odbije |
| 2 | Tabela, šifriranje tajne, skripta za unos partnera | probni partner je u lokalnoj bazi |
| 3 | Server: token, provjera tokena, odjava, ograničenje pokušaja | token se provjerava i potpisom i kroz `sso/validate`; istekao, tuđi i token suspendovane osobe se odbijaju |
| 4 | Stranice `/external/login`, `/register`, `/logout` | cijeli krug radi s malom probnom stranicom partnera na drugom portu |
| 5 | Recenzenti, 390 px, tehnička dokumentacija, mapa prenosa | nema otvorenih nalaza |

**Zavisnost:** `obRoles` se čita iz `bank_team`, pa korak 3 ide poslije tima banke (`05-banke.md`, korak 4). Koraci 1 i 2 ne zavise od njega.

## 6. Otvoreno

1. **Po čemu partner prepoznaje osobu i banku: ID ili email?** Novi sistem daje nove ID-eve. Ako partner čuva stari `userId`, isti broj u novom sistemu može biti druga osoba, pa bi neko kod partnera ušao u tuđi račun. Isto važi za `bankId`. Prijedlog: uvezenim osobama i bankama šalje se stari ID, a novi ID-evi kreću iznad najvećeg starog. Mora se riješiti prije nego što se pravi partner spoji na novi sistem.
2. **Koji su partneri aktivni** i koriste li `/api/external/partners`. Vidi se u staroj bazi (kod, naziv i adrese, bez tajni) i pitanjem partneru.
3. Mogu li partneri zadržati postojeće ključeve ili se izdaju novi. Prijedlog: zadržati, da partner ne mijenja ništa.
