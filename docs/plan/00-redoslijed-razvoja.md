# Redoslijed razvoja i podjela na dva developera

Potvrđeno 23.12.2026. Prije svakog modula zavisnosti se provjeravaju u starom kodu, a plan modula se piše posebno.

| Etapa | Developer A | Developer B |
|---|---|---|
| **0** | faza 1 u `main` | priprema lokalne baze |
| **1. Prva podjela** | **Banke:** banke i godine, osoba × banka × godina, tim banke s 4 uloge | **Obavijesti 2a:** šabloni emailova i dnevnik slanja, pa profil i postavke osobe |
| **2. Puna podjela** | **Prijave:** pozivi, narandžasta i plava prijava, „Moje aplikacije“ | **Builder** (forme, stranice, kviz); **obavijesti 2b** kad Prijave počnu slati prve obavijesti |
| **3** | **Obrada prijava:** statusi, bodovanje, rangiranje, ugovori, kampanje | **Razvoj:** mentorstvo, aktivnosti u zajednici, „lična karta“ |
| **4** | **Finansije:** isplate, budžet, zahtjevi, obrasci | **Izvještaji, analitika, Protokol, Sigurnost, Podrška** |
| **5. Zajedno** | uvoz podataka iz starog sistema | Brevo lista, testiranje, puštanje u rad |

- **Prije javnih stranica ide inline editor** (odluka 23.12.2026): editor, pa landing, pa Pozivi i „Naši rezultati“ (`04-inline-editor.md`).
- Podjela počinje kad je faza 1 u `main`. Etapa 2 počinje kad je gotov modul Banke, jer se na opseg banke i godine oslanjaju prijave, bodovanje i finansije.
- Obavijesti 2a ne zavise od Banaka (`03-faza-2-obavijesti.md`).
- **Kalendar** (planirano 24.12.2026, `07-kalendar.md`): Mozaikov godišnji plan može prije Poziva, a veza s pozivima ide poslije njih. Etapa i developer nisu određeni.
- Ako niz developera A kasni, B prvo preuzima ugovore i kampanje.

## Pravila za rad u dvoje

- Svaki modul ima jednog vlasnika, svoju granu i mali PR.
- Jezgro prava mijenja samo A. Nova akcija ide u katalog kao zaseban mali PR.
- Migracije se spajaju jedna po jedna. Ko spaja drugi, svoju pravi ponovo na novom `main`.
- Prije koda se dogovore tabele i API modula.
- Ko dodaje ekran ili akciju u katalog prava, u istom koraku dodaje i obavijesti tog modula u notifikacijski centar, s tekstom šablona tačno kao u starom sistemu (`03-faza-2-obavijesti.md`, dijelovi 1a i 7).
- Modul je završen tek kad su njegove stare tabele upisane u mapiranje u `uvoz-podataka.md` (dio 3), i one koje se ne uvoze, s razlogom.
