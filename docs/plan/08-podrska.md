# Podrška: rad na porukama iz obrasca „Kontaktiraj nas“

Stari sistem: Admin panel › Podrška (`client/src/pages/admin/support/`, `server/services/support.service.ts`), samo za Global Admina. Pregledano na `origin/development` `82c0051f8` (23.12.2026); fajlovi podrške nisu mijenjani od `5c416e3e0`.

U novom je to poseban ekran **Podrška** u modulu Administracija, na adresi `/podrska`. Ekran i njegove akcije se dodjeljuju osobama (paket ili pojedinačno); system admin ga nema, kao ni ostale dodjeljive ekrane (pravilo iz `CLAUDE.md`: ima tačno svoje ekrane i niko mu ne može dati druge).

Obrazac „Kontaktiraj nas“ i tabele `support_tickets` i `support_ticket_attachments` već postoje (stranica Pomoć).

## Šta ima stari ekran

| Dio | Staro |
|---|---|
| Pregled | 4 broja: otvoreni, dodijeljeni meni, nedodijeljeni, riješeni |
| Lista | Tiket (#broj, naslov, broj slika, pošiljalac, email), kategorija, prioritet, status, dodijeljeno, primljeno |
| Pretraga | naslov, email, tekst poruke, ime pošiljaoca, `#broj` |
| Filteri | status (zadano: otvoreni), kategorija, prioritet, dodijeljeno (meni, nedodijeljeni, osoba) |
| Tiket | pošiljalac, email s „Kopiraj“ i „Odgovori“ (otvara email program), poruka, slike, riješeno (kada i ko) |
| Radnje | označi kao riješen / otvori ponovo, prioritet, dodjela osobi, „Preuzmi tiket“, interne napomene |
| Historija | svaka promjena statusa, prioriteta, dodjele i napomena (bez teksta napomena), ko i kada |
| Emailovi | `support_ticket_created`, `support_ticket_assigned`, `support_ticket_status_change` kroz notifikacijski centar |

## Akcije (katalog prava)

| Ključ | Šta dozvoljava |
|---|---|
| `podrska.pregled` | lista, brojevi, tiket sa slikama, napomenama i historijom |
| `podrska.promijeni-status` | označi kao riješen i otvori ponovo |
| `podrska.promijeni-prioritet` | izmjena prioriteta |
| `podrska.dodijeli` | dodjela tiketa bilo kojoj osobi s ekrana i uklanjanje dodjele |
| `podrska.preuzmi` | dodjela tiketa sebi |
| `podrska.uredi-napomene` | izmjena internih napomena |

Tiket se može dodijeliti samo osobi koja ima ekran Podrška (aktivan račun, potvrđen email i bar jedna akcija ekrana). U starom su to bili aktivni Global Admini.

## Baza (migracija)

- `support_tickets`: `status` (`open`, `resolved`; zadano `open`), `priority` (`low`, `normal`, `high`, `urgent`; zadano `normal`), `assigned_to` (osoba), `internal_notes` (do 5000 znakova), `notes_version` (raste sa svakom izmjenom napomena; izmjena nad starijom verzijom se odbija sa 409).
- Nova tabela `support_ticket_events`: vrsta (`status`, `priority`, `assignment`, `notes`), stara i nova vrijednost, stara i nova dodijeljena osoba, ko i kada.
- „Riješeno (kada i ko)“ i „dodijelio ili dodijelila (kada)“ čitaju se iz događaja, pa `resolved_at`, `resolved_by`, `assigned_at`, `assigned_by` i `updated_at` iz stare tabele ne postoje kao kolone.

## API

| Metoda i putanja | Akcija |
|---|---|
| `GET /api/support-tickets` | pregled |
| `GET /api/support-ticket-stats` | pregled |
| `GET /api/support-ticket-assignees` | pregled |
| `GET /api/support-tickets/:id` | pregled |
| `GET /api/support-tickets/:id/attachments/:attachmentId` | pregled |
| `PUT /api/support-tickets/:id/status` | promijeni status |
| `PUT /api/support-tickets/:id/priority` | promijeni prioritet |
| `PUT /api/support-tickets/:id/assignee` | dodijeli |
| `POST /api/support-tickets/:id/take` | preuzmi |
| `PUT /api/support-tickets/:id/notes` | uredi napomene |

## Razlike prema starom

| Staro | Novo | Razlog |
|---|---|---|
| Samo Global Admin | Dodjeljive akcije | odluka: ekran se dodjeljuje osobama |
| Jedna dozvola za sve radnje | 6 akcija | svaka radnja se dodjeljuje zasebno |
| Bez filtera po datumu | Filter „Primljeno“ od–do | pravilo za liste |
| 10 redova po stranici | 20 | zajednička veličina stranice |
| Veličina slike uz naziv | Samo naziv | veličina se ne čuva u bazi |
| Klik na red otvara tiket | Dugme s okom | isto kao ostale liste |
| Napomene čuva ko zadnji pošalje | Provjera verzije (409) | dvije osobe ne smiju jedna drugoj prepisati tekst |
| Zatvaranje tiketa odbacuje nesačuvane napomene | Pitanje prije zatvaranja | isto kao ostale forme |

## Ne ulazi u ovaj korak

- Emailovi podrške (novi tiket timu i pošiljaocu, dodjela, promjena statusa): idu s notifikacijskim centrom, jer primalac može biti i osoba bez računa.
- Link iz emaila koji otvara tiket (`?ticket=ID`): dolazi s tim emailovima.
- Uvoz starih tiketa i historije: s uvozom podataka.

## Koraci

1. Katalog: ekran i akcije, prevodi.
2. Šema i migracija.
3. Server: lista, brojevi, tiket, slika, izmjene s historijom.
4. Klijent: ekran, filteri, tiket, radnje.
5. Provjera (tsc, build, API, browser na 1280 i 390 px), recenzenti, dokumentacija, mapa prenosa.
