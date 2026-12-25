# Mapa prenosa: stari MOB → novi MOB

Svaka funkcionalnost starog sistema i gdje je u prenosu. Ovo je dokument za praćenje: ništa odavde ne ulazi u kod dok ne dođe korak plana koji to treba (pravilo YAGNI u `CLAUDE.md`).

## Referenca starog koda

- Repo: `/Users/mersedaspahic/Projects/MOB/OmladinskeBanke` (samo čitanje). Putanje ispod su relativne na taj repo.
- Pratimo granu **`development`**. Pregledano na commitu **`5c416e3e0`** (pregled 23.12.2026; prvi pregled je bio na `d8aecbea1`, 17.12.2026). Šta je novo: dio 1a.
- `main` ima hitne ispravke kojih nema na `development` (npr. namjerno isključeni refundi); takve privremene izmjene se ne prenose kao funkcionalnost.

**Prije početka svakog modula:**
1. `git -C /Users/mersedaspahic/Projects/MOB/OmladinskeBanke fetch origin`
2. `git -C … log --oneline 5c416e3e0..origin/development -- <fajlovi modula iz tabele>`
3. Svaka izmjena dobija napomenu u redu (prenijeti ili nije bitno, s razlogom).
4. Pomjeri commit iz ovog dijela na novi i upiši datum.

Isti pregled još jednom pred uvoz podataka.

## Statusi

| Status | Značenje |
|---|---|
| nije preneseno | postoji u starom, u novom još nema |
| u radu | prenosi se u trenutnom koraku |
| preneseno | radi u novom kao u starom |
| izmijenjeno | preneseno, ali po novim pravilima (razlog u dijelu Odluke) |
| ukinuto | namjerno se ne prenosi (razlog u dijelu Odluke) |
| djelimično | dio radi u novom; u redu piše šta nedostaje |
| čeka odluku | postoji u starom, u novom nema i nije odlučeno hoće li se i kada prenijeti (spisak u dijelu 6) |

Kolona **Plan** kaže u kojoj je fazi planirano; prazno znači da još nije planirano.

## 1. Odluke koje mijenjaju staro ponašanje (22.12.2026)

| Staro | Novo |
|---|---|
| Uloge u banci: asistent, koordinator, voditelj, savjetnik, komisija, OOG, menadžer, član odbora | Samo 4 uloge tima (asistent, koordinator, voditelj, savjetnik); svaka ima svoj paket koji važi za tu banku i godinu |
| Komisija, OOG, OB admin, finansijski admin, admin sadržaja, „OB referent“ | Nisu uloge: admin pravi pakete i dodjeljuje ih osobama |
| MODERATOR, Menadžer, Član odbora | Ukinuto |
| `users.role` i ~7 načina provjere prava | Katalog ekrana i akcija, paketi, `can()`, izjava akcije na svakoj ruti |
| Promjena statusa: dozvoljeni prelazi po ulozi | Ko ima „Promjena statusa“ bira bilo koji status koji tok trenutno nudi |
| Odobravanje plaćanja: koordinator narandžaste, voditelj plave | Vrsta granta (narandžasti/plavi) se bira na akciji u paketu |
| Komisija vidi samo plave | Paket samo s plavim akcijama |
| Onboarding korak 1 (telefon, grad, godina rođenja, spol, grupe) | Dio registracije; datum rođenja je cijeli datum |
| Kod za potvrdu: 6 znakova iz UUID-a | 6 cifara |
| Notifikacijski centar: primaoci su uloge i permisije | Faza 2; primaoci su osobe s akcijom na banci |

## 1a. Izmjene u starom sistemu od 17. do 22.12.2026

Pregledano 23.12.2026: 59 commita (48 bez merge commita), `d8aecbea1..5c416e3e0`. Ništa od ovoga ne utiče na fazu 1: registracija, prijava, admin ekran Korisnici, Politika privatnosti i Uslovi nisu mijenjani. Sve ispod se prenosi zajedno sa svojim modulom. Opisi su iz poruka commita, a tabele, rute i prava ekrana Obrasci i ugovori provjereni su u kodu; prije prenosa modula ponašanje se provjerava u kodu.

| Tema | Šta je novo | Prenijeti uz | Napomena |
|---|---|---|---|
| Obrasci i ugovori | Finansije same mijenjaju tekst 8 dokumenata i Podatke Fondacije: verzije, vraćanje ranije verzije, pregled PDF-a, napredno uređivanje uz riječ IZMIJENI. Uz zahtjev se pamti iz koje je verzije dokument napravljen | Finansije (sve banke) | novi ekran, tabela `document_text_versions` i obavijest `document_text_changed`; pregled ima cijelo osoblje finansija, izmjenu Finance admin i Global admin → u novom dvije akcije |
| PDF dokumenti na serveru | Izjave, obrazac s podacima i izvještaj o izvršenom poslu pravi server, ne browser | Forme zahtjeva | nove PDF rute uz ugovor i kupoprodajni ugovor |
| Izjava o sigurnosti djece | Uz „Ugovor“ se potpisuje i lična izjava; obavezna prije slanja potpisanih dokumenata; link na Politiku sigurnosti djece (verzija 02) | Forme zahtjeva | samo ugovor o djelu i autorski honorar, ne kupoprodajni; dvije nove kolone |
| Strani izvršilac | Obavezno ime jednog roditelja i poštanski broj banke; idu i u TXT i Excel za inostranstvo | Forme zahtjeva, Finansije | kolone `supplier_parent_name`, `supplier_bank_postal_code` |
| Banka i država | Prijedlozi dok se kuca, uz slobodan unos | Forme zahtjeva | jedna komponenta za oba polja |
| Kurs eura | Kurs za inostranstvo se mijenja u aplikaciji i dio je verzije skale provizije; plaćen zahtjev zadržava svoj kurs | Finansije (sve banke) | kolona `km_per_eur` |
| Finansije: raspored ekrana | Podstavke Zahtjevi, Bankarske provizije, Porezi, Obrasci i ugovori; filter Poziv; potvrda izmjene provizija i poreza riječju IZMIJENI | Finansije (sve banke) | provizije i porezi su sada stranice, ne prozori |
| Finansije: rebalans | Oznaka zadnjeg rebalansa uz zahtjev; „Rebalans čeka“ i kod zahtjeva spremnih za plaćanje | Finansije (sve banke) | takav zahtjev ne ide u Export TXT |
| Finansije Odbora | Tri podstavke (plaćanje, rebalans, promjena datuma) s brojevima na čekanju; obavijest vodi na pravu podstavku | Finansije banke | |
| Prazna zadnja stranica | Lista prelazi na prethodnu kad zadnja stranica ostane bez redova | sve liste | provjeriti u našoj zajedničkoj listi |
| OB admin Banke | Uklonjeni stari tab i stranica `/ob/manage/:bankId`; greške uz polje kao na serveru; promjena sluga banke seli i prava tima | Banke | seljenje prava ne treba prenositi ako novi model pristupa koristi ID banke umjesto sluga |
| Komisija | Engleske serverske poruke s vlastitim ključevima | ne prenosi se | komisija više nije uloga |
| Ispravke zahtjeva | Opis posla ne briše podatke ugovora; razlog vraćanja starog računa vidi se do ponovnog slanja; „radni odnos“ umjesto „Zaposlen/a“ | Forme zahtjeva | novi kod mora od početka raditi ovako |

**Još nije na `development`:** grana `feature/finance-notifications` (8 commita, zadnji 23.12.2026) daje finansijama ekran za tekst obavijesti o zahtjevima i ugovorima. Uzeta je u obzir u planu faze 2 (`03-faza-2-obavijesti.md`); pregledati je ponovo kad se spoji.

## 2. Ekrani (42)

| Modul | Ekran | Stari FE | Stari BE | Plan | Status | Novi kod |
|---|---|---|---|---|---|---|
| OB odbor | Aplikacije | `client/src/components/ob/odbor/tabs/applications/ApplicationsTab.tsx` | `server/routes/obOdbor.routes.ts`, `server/services/obOdbor.service.ts` |  | nije preneseno | |
| OB odbor | Bodovanje | `client/src/components/ob/odbor/tabs/scoring/ScoringTab.tsx` | `server/routes/modules/application-scoring-module.ts`, `server/services/applicationScoring.service.ts` |  | nije preneseno | |
| OB odbor | Tim | `client/src/components/ob/odbor/tabs/team/TeamTab.tsx` | `server/routes/team.routes.ts`, `server/services/team.service.ts` |  | nije preneseno | |
| OB odbor | Mentorstvo | `client/src/components/ob/odbor/tabs/mentorship/MentorshipTab.tsx` | `server/routes/mentorship.routes.ts`, `server/services/mentorship.service.ts` |  | nije preneseno | |
| OB odbor | Finansije banke | `client/src/components/ob/odbor/finance/financeTab.tsx` | `server/routes/obFinance.routes.ts`, `server/services/obFinance.service.ts` |  | nije preneseno | |
| OB odbor | Izvještaji | `client/src/components/ob/odbor/reports/reportsTab.tsx` | `server/routes/reports.routes.ts`, `server/services/reports.service.ts` |  | nije preneseno | |
| OB odbor | Forme | `client/src/features/ob-analytics-form-results/` | `server/routes/formResults.routes.ts`, `server/services/formAccess.service.ts` |  | nije preneseno | |
| OOG | Pregled banke | `client/src/pages/ob/municipal/MunicipalDashboard.tsx` | `server/ob-routes-fixed.ts` (/municipal), `server/services/municipal.service.ts` |  | nije preneseno | |
| OB admin | Analitika | `client/src/components/ob/admin/analytics/OBAnalytics.tsx` | `server/routes/obAdminAnalytics.routes.ts`, `server/services/obAdminAnalytics.service.ts` |  | nije preneseno | |
| OB admin | Pozivi | `client/src/components/ob/admin/calls/OBCallsManagement.tsx` | `server/ob-calls-routes.ts`, `server/services/calls.service.ts` |  | izmijenjeno (24.12.2026, stari kod na `210f4a827`; lista, novi poziv, izmjena i brisanje rade. Status se računa iz datuma pri čitanju, budžet je zbir planova banaka, vrijeme je uvijek po Sarajevu, adresa se pri izmjeni naslova ne mijenja sama, brisanje je `deleted_at`. Nisu preneseni: vrsta „Prilagođeni“, prilagođeni datumi po banci, crowdfunding stranica poziva i zabrana brisanja poziva s prijavama) | `client/src/modules/calls/`, `server/modules/calls/` |
| OB admin | Banke | `client/src/components/ob/admin/youth-banks/OBYouthBanks.tsx` | `server/ob-admin-routes.ts`, `server/routes/obBanks.routes.ts` |  | u radu (finansije godine dolaze s finansijskim modulom) | `client/src/modules/banks/`, `server/modules/banks/` |
| OB admin | Ljudi | `client/src/components/ob/admin/committee-people/OBCommitteePeople.tsx` | `server/routes/obPeople.routes.ts`, `server/services/obPeople.query.service.ts` |  | izmijenjeno | `client/src/modules/banks/team/`, `server/modules/banks/team/` |
| OB admin | Kampanje | `client/src/components/ob/admin/campaigns/OBCampaignsManagement.tsx` | `server/routes/obAdminCampaigns.routes.ts`, `server/services/obAdminCampaigns.service.ts` |  | nije preneseno | |
| OB admin | Projekti (narandžasti) | `client/src/components/ob/admin/projects/OBProjectsManagement.tsx` | `server/routes/orange-grant-routes-fixed.ts`, `server/controllers/orangeGrants.controller.ts` |  | nije preneseno | |
| OB admin | Biznisi (plavi) | `client/src/components/ob/admin/microbusiness/OBMicroBusinessManagement.tsx` | `server/routes/obAdminMicrobusiness.routes.ts`, `server/services/obAdminMicrobusiness.service.ts` |  | nije preneseno | |
| OB admin | Finansije (sve banke) | `client/src/components/ob/admin/finance/oBAdminFinanceManagement.tsx` | `server/routes/obFinance.routes.ts`, `server/services/obFinance.service.ts` |  | nije preneseno | |
| OB admin | Finansije: Obrasci i ugovori | `client/src/features/document-texts/` | `server/routes/obFinance.routes.ts`, `server/services/documentTexts.service.ts` |  | nije preneseno | |
| OB admin | Protokol | `client/src/components/ob/admin/protocol/protocol.tsx` | `server/routes/obProtocol.routes.ts`, `server/services/obProtocol.service.ts` |  | nije preneseno | |
| OB admin | Setup | `client/src/components/ob/admin/setup/OBAdminSetup.tsx` | `server/routes/obBankPayments.routes.ts`, `server/routes/obDonorPlans.routes.ts`, `server/routes/obDonorSchedule.routes.ts` |  | nije preneseno | |
| OB admin | Builder: stranice, članci, kategorije | `client/src/components/ob/admin/builder/OBAdminBuilder.tsx`, `client/src/features/ob-builder-pages/` | `server/routes/pages.routes.ts`, `server/routes/articles.routes.ts`, `server/routes/categories.routes.ts` |  | djelimično (25.12.2026, na `210f4a827`; članci i kategorije preneseni, opis u `09-clanci.md`; nema: stranice iz Buildera) | `client/src/modules/articles/`, `server/modules/articles/` |
| OB admin | Builder: forme | `client/src/components/ob/admin/builder/components/forms/OBFormaBuilder.tsx`, `client/src/features/form-builder/` | `server/routes/forms.routes.ts`, `server/services/formSubmission.service.ts` |  | nije preneseno | |
| OB admin | Builder: kviz | `client/src/components/ob/admin/builder/components/quiz/QuizBuilderTabs.tsx` | `server/routes/quizBuilder.routes.ts`, `server/services/quizBuilder.service.ts` |  | djelimično (25.12.2026, plan `11-kviz.md`: sve osim ekrana odbora s prijavama za asistente) | `client/src/modules/quizzes/`, `server/modules/quizzes/` |
| OB admin | Uređivanje javnih stranica | `client/src/components/ob/sections/edit/useOBPageEditing.ts`, `client/src/hooks/usePageContentEditing.ts` | `server/routes/page-content.routes.ts`, `server/services/page-content.service.ts` |  | djelimično (landing, uslovi korištenja, politika privatnosti, sigurnost plaćanja i „Naši rezultati“, s blokom „Kviz“; bez forme i članaka) | `client/src/modules/public-pages/`, `client/src/modules/legal/`, `server/modules/public-pages/` |
| Notifikacijski centar | Notifikacijski centar | `client/src/pages/notification-center/NotificationCenterPage.tsx` | `server/routes/notificationTemplates.routes.ts`, `server/notifications/center/` | faza 2 | djelimično (dio 2a: uređivanje šablona o računu i dnevnik slanja; ostalo u dijelu 2b, analitika pred puštanje u rad) | `client/src/modules/notifications/`, `server/modules/notification-templates/`, `server/modules/notification-emails/`, `server/notifications/` |
| System admin | Korisnici | `client/src/pages/admin/user-management/UserManagementPage.tsx` | `server/routes/users.routes.ts`, `server/services/users.service.ts` | faza 1 | preneseno (lista, detalji, novi račun, izmjena, suspenzija i aktivacija, link za lozinku, brisanje, historija pristupa); bez grupne promjene uloge i kartice „Nedavni korisnici“ | `client/src/modules/users/`, `server/modules/users/` |
| System admin | Sigurnost: zemlje i domeni | `client/src/pages/admin/access-restrictions/AccessRestrictions.tsx` | `server/routes/security-routes.ts`, `server/services/accessRestrictions.service.ts` |  | preneseno (24.12.2026, stari kod na `210f4a827`; samo system admin, ne može se dodijeliti; blokada po zemlji radi) |`client/src/modules/security/`, `server/modules/security/` |
| System admin | Sigurnost: pristup | `client/src/pages/admin/ip-access/IpAccess.tsx` | `server/routes/security-routes.ts`, `server/services/ipAccess.service.ts` |  | preneseno (24.12.2026, stari kod na `210f4a827`; samo system admin, ne može se dodijeliti; automatska blokada radi) |`client/src/modules/security/`, `server/modules/security/` |
| System admin | Sigurnost: logovi | `client/src/pages/admin/activity-logs/ActivityLogs.tsx` | `server/routes/security-routes.ts`, `server/services/activityLogs.service.ts` |  | preneseno (24.12.2026, stari kod na `210f4a827`; samo system admin, ne može se dodijeliti) |`client/src/modules/security/`, `server/modules/security/` |
| System admin | Sigurnost: događaji | `client/src/pages/admin/security-events/SecurityEvents.tsx` | `server/routes/security-routes.ts`, `server/services/securityEvents.service.ts` |  | preneseno (24.12.2026, stari kod na `210f4a827`; samo system admin, ne može se dodijeliti) |`client/src/modules/security/`, `server/modules/security/` |
| System admin | Podrška | `client/src/pages/admin/support/SupportAdminPage.tsx` | `server/routes/support.routes.ts`, `server/services/support.service.ts` | `docs/plan/08-podrska.md` | izmijenjeno (23.12.2026, na `/podrska`; fajlovi podrške nisu mijenjani do `82c0051f8`. Ekran i 6 akcija se dodjeljuju osobama umjesto Global Adminu. Radi: brojevi, lista s pretragom i filterima, tiket sa slikama, status, prioritet, dodjela, preuzimanje, interne napomene, historija. Nedostaje: emailovi `support_ticket_created`, `_assigned` i `_status_change` i link iz emaila koji otvara tiket (s notifikacijskim centrom). Razlike su u planu) | `client/src/modules/support/`, `server/modules/support/` |
| Korisnik (Zona) | Moje aplikacije | `client/src/pages/zona/tabs/my-application/MyApplicationsTab.tsx` | `server/routes/zona.routes.ts`, `server/services/zona.service.ts` |  | nije preneseno | |
| Korisnik (Zona) | Aktivnosti u zajednici | `client/src/pages/zona/tabs/VolunteerActivitiesTab.tsx` | `server/routes/volunteerActivities.routes.ts`, `server/services/volunteerActivities.service.ts` |  | nije preneseno | |
| Korisnik (Zona) | Isplate i budžet | `client/src/pages/zona/tabs/budget/BudgetTab.tsx` | `server/routes/paymentRequestRoutes.ts`, `server/routes/spending.routes.ts`, `server/routes/rebalance.routes.ts` |  | nije preneseno | |
| Korisnik (Zona) | Moji izvještaji | `client/src/pages/zona/tabs/reports/reportsTab.tsx` | `server/routes/reports.routes.ts`, `server/services/reports.service.ts` |  | nije preneseno | |
| Korisnik (Zona) | Ugovori | `client/src/pages/zona/tabs/UgovoriTab.tsx` | `server/routes/userGrants.routes.ts`, `server/services/officialContractPdf.service.ts` |  | nije preneseno | |
| Korisnik (Zona) | Forme prijave | `client/src/pages/zona/registration-form/RegistrationFormPage.tsx`, `client/src/pages/forms/FormPage.tsx` | `server/routes/forms.routes.ts`, `server/controllers/blueRegistration.controller.ts` |  | nije preneseno | |
| Korisnik (Zona) | Forme zahtjeva | `client/src/features/payment-requests/` | `server/routes/paymentRequestRoutes.ts`, `server/routes/modules/refund-request-module.ts`, `server/services/paymentRequests.service.ts` |  | nije preneseno | |
| Korisnik (Zona) | Profil i postavke | `client/src/pages/profile/ProfilePage.tsx`, `client/src/pages/settings.tsx` | `server/routes/profile.routes.ts`, `server/user-settings-routes.ts` | `07-profil-postavke.md` | djelimično (vlastiti profil, izmjena podataka, promjena lozinke, privatnost, deaktivacija, prekidači obavijesti; slika, datum izmjene lozinke i brisanje računa u fazi 2; interesovanja, država, javni profil i kartica uloga: čeka odluku) | `client/src/modules/account/`, `server/modules/account/` |
| Korisnik (Zona) | Obavijesti | `client/src/pages/NotificationsPage.tsx` | `server/routes/notification-v2.routes.ts`, `server/services/notification-v2.service.ts` |  | nije preneseno | |
| Projekat i biznis | Narandžasti projekat | `client/src/features/application-wizard/orange/OrangeWizardPage.tsx`, `client/src/pages/orange-grant/canvasNarandzastiPregled.tsx` | `server/routes/orange-grant-routes-fixed.ts`, `server/services/orangeCanvas.service.ts` |  | nije preneseno | |
| Projekat i biznis | Plavi biznis | `client/src/features/application-wizard/blue/BlueWizardPage.tsx`, `client/src/pages/blue-grant/canvasPlaviPregled.tsx` | `server/routes/blueGrant.routes.ts`, `server/services/blueCanvas.service.ts` |  | nije preneseno | |
| Projekat i biznis | Javne liste i pozivi | `client/src/pages/ob/calls/CallsPage.tsx`, `client/src/pages/odobrene-aplikacije.tsx` | `server/ob-calls-routes.ts`, `server/routes/orange-grants-approved-routes.ts` |  | u radu (24.12.2026: javna lista poziva radi; prijava na poziv i odobrene aplikacije ne) | `client/src/modules/calls/list/` |

## 3. Akcije na ekranima (174)

„Uslov danas“ opisuje stari sistem (iz koda, `d8aecbea1`; novi redovi iz `5c416e3e0`), uključujući stare uloge; u novom sistemu važe odluke iz dijela 1.

### OB odbor

| Ekran | Akcija | Uslov danas | Status | Novi kod |
|---|---|---|---|---|
| Aplikacije | Pregled | Banke iz dodjele; SAV i komisija sve banke te godine; komisija samo plave | nije preneseno | |
| Aplikacije | Promjena statusa | Dozvoljeni prelazi po ulozi i statusu; narandžaste zaključane od 1.3.; Rangirana tek uz 2 bodovanja | nije preneseno | |
| Aplikacije | Grupna promjena statusa | Kao promjena statusa; bez završnih statusa | nije preneseno | |
| Aplikacije | Komentar | Banka; narandžaste zaključane od 1.3. | nije preneseno | |
| Aplikacije | Bodovanje iz menija (mobitel) | Narandžaste u statusu Na rangiranju | nije preneseno | |
| Aplikacije | Broj ugovora i ugovor | Plave u DD1 i DD2; narandžaste Odobrena | nije preneseno | |
| Aplikacije | Registracijska forma: odobri ili vrati | Plava u statusu Potpisan ugovor | nije preneseno | |
| Aplikacije | Zakaži refund | Nakon Nije postignut cilj, Odustali ili Odbijena | nije preneseno | |
| Aplikacije | Obavijesti donatore | Nakon kampanje ili odobrenog izvještaja | nije preneseno | |
| Aplikacije | Historija statusa |  | nije preneseno | |
| Bodovanje | Pregled | Banke iz dodjele; ne vidi osoba koja je samo u komisiji | nije preneseno | |
| Bodovanje | Boduj | Status Na rangiranju; godina nije zaključana; VOD svoja banka | nije preneseno | |
| Bodovanje | Rangiranje | Banke iz dodjele | nije preneseno | |
| Tim | Pregled članova | Banke iz dodjele | nije preneseno | |
| Tim | Prijave za asistente: pregled |  | nije preneseno | |
| Tim | Prijave za asistente: odluka | Prijava završena | nije preneseno | |
| Mentorstvo | Zahtjevi za mentorstvo: pregled | SAV sve banke; komisija samo plave | nije preneseno | |
| Mentorstvo | Mentoriši tim i Riješeno | Godina poziva; narandžaste zaključane od 1.3. | nije preneseno | |
| Mentorstvo | Poruke | Piše samo dodijeljeni mentor | nije preneseno | |
| Mentorstvo | Ocijeni mentora | Zahtjev riješen | nije preneseno | |
| Mentorstvo | Analitika i izvještaji |  | nije preneseno | |
| Finansije banke | Pregled zahtjeva za plaćanje | KOO narandžasti, VOD plavi | nije preneseno | |
| Finansije banke | Odobri ili odbij zahtjev | Prvi krug; vlasnik ne odlučuje o svom zahtjevu | nije preneseno | |
| Finansije banke | Komentar na zahtjev |  | nije preneseno | |
| Finansije banke | Pregled rebalansa |  | nije preneseno | |
| Finansije banke | Odobri ili odbij rebalans | VOD samo narandžasti; plavi samo OB admin | nije preneseno | |
| Finansije banke | Promjena datuma: odluka | Razlog obavezan kod odbijanja | nije preneseno | |
| Izvještaji | Pregled | Banke gdje je VOD u godini poziva | nije preneseno | |
| Izvještaji | Odobri ili vrati u doradu | Izvještaj poslan | nije preneseno | |
| Forme | Pregled i export odgovora | Registracijska forma plavih; ne vidi osoba koja je samo u komisiji | nije preneseno | |

### OOG

| Ekran | Akcija | Uslov danas | Status | Novi kod |
|---|---|---|---|---|
| Pregled banke | Pregled | Samo svoja banka i godina | nije preneseno | |
| Pregled banke | Pregled po projektima |  | nije preneseno | |
| Pregled banke | Pregled po biznisima |  | nije preneseno | |
| Pregled banke | Finansiranje i raspored |  | nije preneseno | |
| Pregled banke | Izvod potrošnje |  | nije preneseno | |
| Pregled banke | Export Excel | Samo tabovi Projekti i Biznisi | nije preneseno | |

### OB admin

| Ekran | Akcija | Uslov danas | Status | Novi kod |
|---|---|---|---|---|
| Analitika | Pregled (8 podtabova) |  | nije preneseno | |
| Analitika | Export |  | nije preneseno | |
| Analitika | Rezultati kviza i formi |  | djelimično (25.12.2026: kviz, na ekranu „Rezultati kvizova“; forme ne) | `client/src/modules/quizzes/results/` |
| Pozivi | Pregled |  | preneseno (`pozivi.pregled`; filter „Status“ gleda status koji poziv trenutno ima, dodani „Sve godine“ i period prijava) | `client/src/modules/calls/`, `server/modules/calls/` |
| Pozivi | Kreiraj i uredi |  | preneseno (`pozivi.uredi`; dodjeljuje system admin, stare uloge ne važe) | `client/src/modules/calls/`, `server/modules/calls/` |
| Pozivi | Obriši |  | izmijenjeno (`pozivi.obrisi`, zasebna akcija; briše se kroz `deleted_at`) | `client/src/modules/calls/`, `server/modules/calls/` |
| Banke | Pregled | Filter godine ima i „Sve godine“ | izmijenjeno | `client/src/modules/banks/BanksPage.tsx`, `server/modules/banks/` |
| Banke | Nova banka | Adresa javne stranice prati mjesto dok je osoba ne promijeni | preneseno | `client/src/modules/banks/`, `server/modules/banks/` |
| Banke | Uredi podatke banke i javnu stranicu | Podaci banke, adresa javne stranice i link na nju | preneseno | `client/src/modules/banks/`, `server/modules/banks/` |
| Banke | Dodaj i otvori godinu |  | preneseno | `client/src/modules/banks/`, `server/modules/banks/` |
| Banke | Plan budžeta i podaci godine | Logotipi preneseni; uplate, potrošnja, prenos i zaključivanje godine čekaju finansije | u radu | `client/src/modules/banks/`, `server/modules/banks/` |
| Banke | Dodaj člana tima | Bez pozicije: uloga govori isto; uloga se bira, nema unaprijed izabrane | izmijenjeno | `client/src/modules/banks/team/`, `server/modules/banks/team/` |
| Banke | Ukloni člana tima | Uz potvrdu da osoba gubi prava uloge | preneseno | `client/src/modules/banks/team/`, `server/modules/banks/team/` |
| Banke | Zaključi godinu | Global admin ne vidi dugme | nije preneseno | |
| Ljudi | Pregled | Samo osobe koje su te godine u nekoj banci | preneseno | `client/src/modules/banks/team/`, `server/modules/banks/team/` |
| Ljudi | Dodijeli ili ukloni iz banke | Pojedinačno; svaka izmjena se upisuje odmah, a u starom sve zajedno na „Sačuvaj“ | izmijenjeno | `client/src/modules/banks/team/`, `server/modules/banks/team/` |
| Ljudi | Grupna dodjela i uklanjanje | Kao u starom; uklanjanje dodatno traži potvrdu | izmijenjeno | `client/src/modules/banks/team/`, `server/modules/banks/team/bulkTeam.service.ts` |
| Kampanje | Pregled |  | nije preneseno | |
| Kampanje | Transakcije |  | nije preneseno | |
| Kampanje | Refund |  | nije preneseno | |
| Kampanje | Export |  | nije preneseno | |
| Projekti (narandžasti) | Pregled i historija statusa |  | nije preneseno | |
| Projekti (narandžasti) | Otvori formu (samo pregled) |  | nije preneseno | |
| Projekti (narandžasti) | Promjena statusa |  | nije preneseno | |
| Projekti (narandžasti) | Obriši aplikaciju | Samo sistemski račun Admin | nije preneseno | |
| Biznisi (plavi) | Pregled i historija statusa |  | nije preneseno | |
| Biznisi (plavi) | Promjena statusa |  | nije preneseno | |
| Biznisi (plavi) | Obriši biznis |  | nije preneseno | |
| Finansije (sve banke) | Pregled |  | nije preneseno | |
| Finansije (sve banke) | Drugi krug ugovora |  | nije preneseno | |
| Finansije (sve banke) | Kontrola i plaćanje | Statusi Čeka kontrolu ili Ažuriran; bez rebalansa na čekanju | nije preneseno | |
| Finansije (sve banke) | Vrati na kontrolu |  | nije preneseno | |
| Finansije (sve banke) | Zatvori napušten zahtjev |  | nije preneseno | |
| Finansije (sve banke) | Export TXT i Excel |  | nije preneseno | |
| Finansije (sve banke) | Provizija i porez |  | nije preneseno | |
| Finansije (sve banke) | Ugovor granta (PDF) |  | nije preneseno | |
| Finansije (sve banke) | Dokument zahtjeva: pregled i preuzimanje |  | nije preneseno | |
| Finansije: Obrasci i ugovori | Pregled tekstova, historije i PDF primjera | Osoblje finansija | nije preneseno | |
| Finansije: Obrasci i ugovori | Uredi tekst, vrati verziju, Podaci Fondacije | Finance admin i Global admin | nije preneseno | |
| Protokol | Pregled |  | nije preneseno | |
| Protokol | Export |  | nije preneseno | |
| Setup | Pregled |  | nije preneseno | |
| Setup | Evidencija uplata: dodaj, uredi, obriši |  | nije preneseno | |
| Setup | Evidencija donatora: dodaj, uredi, obriši | Brisanje nije moguće ako je donator raspoređen | nije preneseno | |
| Setup | Ažuriranje donatora |  | nije preneseno | |
| Setup | Raspored donatora: uredi red |  | nije preneseno | |
| Builder: stranice, članci, kategorije | Pregled |  | djelimično (25.12.2026, na `210f4a827`; članci i kategorije preneseni, opis u `09-clanci.md`; nema: stranice iz Buildera) | `client/src/modules/articles/`, `server/modules/articles/` |
| Builder: stranice, članci, kategorije | Kreiraj i uredi |  | djelimično (25.12.2026, na `210f4a827`; članci i kategorije preneseni, opis u `09-clanci.md`; nema: stranice iz Buildera) | `client/src/modules/articles/`, `server/modules/articles/` |
| Builder: stranice, članci, kategorije | Obriši |  | djelimično (25.12.2026, na `210f4a827`; članci i kategorije preneseni, opis u `09-clanci.md`; nema: stranice iz Buildera) | `client/src/modules/articles/`, `server/modules/articles/` |
| Builder: forme | Pregled i odgovori |  | nije preneseno | |
| Builder: forme | Nova forma i uredi |  | nije preneseno | |
| Builder: forme | Podijeli (link i QR) |  | nije preneseno | |
| Builder: forme | Objavi i arhiviraj |  | nije preneseno | |
| Builder: forme | Dupliraj |  | nije preneseno | |
| Builder: forme | Obriši |  | nije preneseno | |
| Builder: kviz | Pregled i rezultati |  | preneseno 25.12.2026 (akcije `kvizovi.pregled` i `rezultati-kvizova.pregled`) | `client/src/modules/quizzes/`, `server/modules/quizzes/` |
| Builder: kviz | Kreiraj, uredi i objavi |  | preneseno 25.12.2026 (akcije `kvizovi.uredi`, `kvizovi.objavi` i `kvizovi.obrisi`) | `client/src/modules/quizzes/`, `server/modules/quizzes/` |
| Builder: kviz | Predaje i export |  | preneseno 25.12.2026 (Excel i PDF, akcija `rezultati-kvizova.izvezi`) | `client/src/modules/quizzes/`, `server/modules/quizzes/` |
| Uređivanje javnih stranica | OB, MOB stranice i Naši rezultati | Uredi stranicu direktno na stranici | djelimično (OB početna i „Naši rezultati“; stranice iz Buildera ne) | `client/src/modules/public-pages/` |
| Uređivanje javnih stranica | Pozivi, crowdfunding i pravne stranice |  | djelimično (pravne stranice i stranica poziva; crowdfunding ne) | `client/src/modules/public-pages/`, `client/src/modules/legal/`, `client/src/modules/calls/page/` |
| Uređivanje javnih stranica | Uredi banku sa javne stranice | Dugme otvara ekran Banke | preneseno | `client/src/modules/banks/public/BankHeader.tsx` |

### Notifikacijski centar

| Ekran | Akcija | Uslov danas | Status | Novi kod |
|---|---|---|---|---|
| Notifikacijski centar | Templejti: novi i uredi |  | djelimično (uređivanje i početni tekst; novi dolaze uz module) | `client/src/modules/notifications/`, `server/modules/notification-templates/` |
| Notifikacijski centar | Templejti: aktiviraj, arhiviraj, vrati |  | nije preneseno | |
| Notifikacijski centar | Izgled emaila | Sačuvaj, vrati početne vrijednosti | nije preneseno | |
| Notifikacijski centar | Dnevnik slanja i pošalji ponovo |  | djelimično (dnevnik; „Pošalji ponovo“ u dijelu 2b) | `client/src/modules/notifications/`, `server/modules/notification-emails/` |
| Notifikacijski centar | Analitika: osvježi iz Breva |  | nije preneseno | |
| Notifikacijski centar | Podsjetnici o realizaciji: pregled |  | nije preneseno | |

### System admin

| Ekran | Akcija | Uslov danas | Status | Novi kod |
|---|---|---|---|---|
| Korisnici | Pregled i detalji | Filteri Spol i Datum rođenja (godina, po želji mjesec i dan; s kolonama u tabeli), redoslijed po datumu registracije klikom na zaglavlje kolone. Zadnja prijava je samo u panelu osobe; njena kolona i filter su uklonjeni (odluka 24.12.2026). Kolona ID i pretraga po ID-u su uklonjene (odluka 24.12.2026). Filter po ulozi nije prenesen: paket se filtrira na „Osobe i ekrani“ (odluka 24.12.2026) | preneseno | `client/src/modules/users/`, `server/modules/users/` |
| Korisnici | Novi korisnik i uredi | Novi račun nema lične podatke ni prihvaćene uslove, kao u starom. Uloga se ne bira: pristup ide kroz pakete i banke. Vlastiti račun se ovdje ne uređuje. Pregled i uređivanje su jedan panel iza olovke (odluka 24.12.2026) | preneseno | `server/modules/users/userAccount.service.ts`, `client/src/modules/users/components/` |
| Korisnici | Suspenduj i aktiviraj |  | preneseno | `client/src/modules/users/`, `server/modules/users/` |
| Korisnici | Reset lozinke | Link važi 24 sata; token je iza `#` u adresi. Tekst emaila: odstupanje u `03-faza-2-obavijesti.md`, dio 1a | preneseno | `server/modules/users/userPasswordReset.service.ts`, `client/src/modules/auth/pages/LinkPasswordPage.tsx` |
| Korisnici | Historija pristupa | U panelu osobe, iz `access_audit` | preneseno | `server/modules/users/userAccessHistory.service.ts`, `client/src/modules/users/components/AccessHistory.tsx` |
| Korisnici | Obriši | Anonimizacija kao u starom („Deleted User“, zamjenski email); uz to se čiste dnevnici i Brevo kontakt | preneseno | `server/modules/users/userDeletion.service.ts` |
| Korisnici | Grupna promjena uloge |  | nije preneseno | |
| Korisnici | Upravljaj dozvolama | Zamijenjeno ekranima „Osobe i ekrani“ i „Paketi“ | izmijenjeno | `client/src/modules/user-access/`, `server/modules/user-access/` |
| Sigurnost: zemlje i domeni | Dodaj ili ukloni zemlju | BiH i zemlja iz koje je admin prijavljen ili prijavljena se ne mogu ukloniti | preneseno | `client/src/modules/security/`, `server/modules/security/` |
| Sigurnost: zemlje i domeni | Dozvoli zemlju iz blokiranih pokušaja |  | preneseno | `client/src/modules/security/`, `server/modules/security/` |
| Sigurnost: zemlje i domeni | Blokiraj ili odblokiraj domenu | Broj odbijenih registracija se računa iz događaja | preneseno | `client/src/modules/security/`, `server/modules/security/` |
| Sigurnost: pristup | Blokiraj, izmijeni, ukloni adresu | Vlastita adresa se ne može blokirati | preneseno | `client/src/modules/security/`, `server/modules/security/` |
| Sigurnost: pristup | Izuzeci: dodaj, izmijeni, ukloni | Izuzetak važi i za blokadu adrese i za zemlju | preneseno | `client/src/modules/security/`, `server/modules/security/` |
| Sigurnost: pristup | Blokiraj sumnjivu adresu | IPv6 adrese istog /64 su jedan red | preneseno | `client/src/modules/security/`, `server/modules/security/` |
| Sigurnost: logovi | Pregled |  | preneseno | `client/src/modules/security/`, `server/modules/security/` |
| Sigurnost: događaji | Pregled |  | preneseno | `client/src/modules/security/`, `server/modules/security/` |
| Sigurnost: događaji | Označi kao pregledano |  | preneseno | `client/src/modules/security/`, `server/modules/security/` |
| Podrška | Pregled tiketa |  | preneseno (akcija `podrska.pregled`) | |
| Podrška | Riješi i ponovo otvori |  | preneseno (akcija `podrska.promijeni-status`) | |
| Podrška | Izmjena prioriteta |  | preneseno (akcija `podrska.promijeni-prioritet`) | |
| Podrška | Dodjela tiketa osobi |  | izmijenjeno (akcija `podrska.dodijeli`; dodjeljuje se osobi koja ima ekran Podrška, ne Global Adminu) | |
| Podrška | Preuzmi tiket |  | preneseno (akcija `podrska.preuzmi`) | |
| Podrška | Interne napomene |  | preneseno (akcija `podrska.uredi-napomene`) | |
| Podrška | Kopiraj email |  | preneseno (dio pregleda) | |

### Korisnik (Zona)

| Ekran | Akcija | Uslov danas | Status | Novi kod |
|---|---|---|---|---|
| Moje aplikacije | Pregled i nova aplikacija |  | nije preneseno | |
| Moje aplikacije | Uredi aplikaciju | Vlasnik; nacrt ili na doradi | nije preneseno | |
| Moje aplikacije | Kontakt mentor | Ako je mentor dodijeljen | nije preneseno | |
| Moje aplikacije | Storytelling i Vještine | Narandžasta; po statusu | nije preneseno | |
| Moje aplikacije | Potvrde donacije, kriteriji i resursi | Narandžasta | nije preneseno | |
| Moje aplikacije | Napusti tim | Član tima koji nije autor | nije preneseno | |
| Moje aplikacije | Obriši | Autor; samo nacrt | nije preneseno | |
| Moje aplikacije | Registracijska forma | Podnositelj plave prijave | nije preneseno | |
| Moje aplikacije | Pozivi i zahtjevi za tim: prihvati, odbij, povuci | Autor; onaj ko je poslao zahtjev | nije preneseno | |
| Aktivnosti u zajednici | Volonterski i korisnički QR | U periodu aktivnosti | nije preneseno | |
| Aktivnosti u zajednici | Tim forma |  | nije preneseno | |
| Aktivnosti u zajednici | Zahtjev za izmjenu perioda | Vlasnik; narandžasta u realizaciji | nije preneseno | |
| Isplate i budžet | Novi zahtjev za plaćanje | Vlasnik; narandžasta u realizaciji ili plava aktivna | nije preneseno | |
| Isplate i budžet | Novi zahtjev za rebalans | Isto; ne dok rebalans čeka | nije preneseno | |
| Isplate i budžet | Uredi, vidi, učitaj predračun | Po statusu zahtjeva | nije preneseno | |
| Isplate i budžet | Obriši nacrt i povuci vraćeni |  | nije preneseno | |
| Isplate i budžet | Komentari |  | nije preneseno | |
| Moji izvještaji | Kreiraj izvještaj | Plava tek kad je ugovor realizovan; jedan po vrsti | nije preneseno | |
| Moji izvještaji | Pregled i uredi nacrt |  | nije preneseno | |
| Moji izvještaji | Pošalji izvještaj | Vlasnik; nacrt | nije preneseno | |
| Ugovori | Preuzmi .docx i pregled PDF | Ako ugovor postoji | nije preneseno | |
| Forme prijave | Narandžasta: popuni i pošalji | Pošalji samo autor u nacrtu; admin samo gleda | nije preneseno | |
| Forme prijave | Narandžasta: pozovi ili ukloni člana tima | Autor | nije preneseno | |
| Forme prijave | Plava: popuni i pošalji | Uređuje samo autor; odbor i admin gledaju | nije preneseno | |
| Forme zahtjeva | Zahtjev za plaćanje i prilozi | Vlasnik granta; refundacija, kupoprodajni ugovor, račun, ugovor o djelu | nije preneseno | |
| Forme zahtjeva | Zahtjev za rebalans | Vlasnik | nije preneseno | |
| Forme zahtjeva | Zahtjev za period aktivnosti | Vlasnik | nije preneseno | |
| Profil i postavke | Uredi profil |  | izmijenjeno (telefon, grad i spol obavezni kao u registraciji; cijeli datum rođenja; interesovanja i država: čeka odluku) | `server/modules/account/ownProfile.service.ts` |
| Profil i postavke | Obavijesti: in-app i email |  | djelimično (prekidači na „Moj profil“; slanje ih poštuje od dijela 2b, a admin tuđe ne mijenja) | `client/src/modules/account/components/NotificationPreferencesCard.tsx`, `server/modules/account/notificationPreferences.service.ts` |
| Profil i postavke | Promijeni lozinku |  | preneseno (datum zadnje izmjene u fazi 2) | `server/modules/account/accountSecurity.service.ts` |
| Profil i postavke | Deaktiviraj ili obriši račun |  | djelimično (deaktivacija; brisanje u fazi 2) | `server/modules/account/accountSecurity.service.ts` |
| Obavijesti | Pregled i označi pročitano |  | nije preneseno | |

### Projekat i biznis

| Ekran | Akcija | Uslov danas | Status | Novi kod |
|---|---|---|---|---|
| Narandžasti projekat | Pregled, budžet, aktivnosti, uticaj |  | nije preneseno | |
| Narandžasti projekat | Uredi | Vlasnik ili tim; nacrt ili Pending | nije preneseno | |
| Narandžasti projekat | Mentorstvo: zahtjev, poruka, ocjena | Vlasnik ili tim; ne kad je godina zaključana | nije preneseno | |
| Narandžasti projekat | Izvještaj: pregled | U realizaciji i izvještaju | nije preneseno | |
| Narandžasti projekat | Izvještaj: odobri ili vrati u doradu | Poslan izvještaj; pravo vraća server | nije preneseno | |
| Narandžasti projekat | Izvještaj: obavijesti donatore |  | nije preneseno | |
| Narandžasti projekat | Komentari | I vlasnik; ostali samo za banku iz dodjele | nije preneseno | |
| Narandžasti projekat | Donacija, poster, podijeli | Poster kad je projekat javan | nije preneseno | |
| Plavi biznis | Pregled, canvas, SDG i ESG |  | nije preneseno | |
| Plavi biznis | Budžet |  | nije preneseno | |
| Plavi biznis | Mentorstvo | Samo vlasnik | nije preneseno | |
| Plavi biznis | Izvještaj |  | nije preneseno | |
| Plavi biznis | Komentari | I vlasnik; ostali samo za banku iz dodjele | nije preneseno | |
| Plavi biznis | Uredi | Vlasnik; nacrt dok je poziv aktivan ili na doradi | nije preneseno | |
| Plavi biznis | Javni ili komisijski prikaz | I vlasnik | nije preneseno | |
| Plavi biznis | Podijeli |  | nije preneseno | |
| Javne liste i pozivi | Prijavi se na tim i pridruži se | Pravila za pridruživanje | nije preneseno | |
| Javne liste i pozivi | Prijavi se na poziv, nastavi, pregledaj |  | nije preneseno | |


## 4. Ostale stranice i rute

| Dio | Ruta | Stari fajl | Svrha | Plan | Status | Novi kod |
|---|---|---|---|---|---|---|
| Javno | `/ob` | `client/src/pages/ob.tsx` | Početna OB stranica |  | izmijenjeno (landing na `/`, uređuje se inline editorom; tekst, fotografija i dva videa preneseni 24.12.2026.) | `client/src/modules/public-pages/landing/` |
| Javno | `/ob/landing-a` | `client/src/components/ob/landing/Landing.tsx` | Druga varijanta početne |  | nije preneseno | |
| Javno | `/ob/youth-banks` | `client/src/pages/ob/YouthBanksGrid.tsx` | Lista omladinskih banaka | `10-javne-stranice-banaka.md` | preneseno (`/omladinske-banke`) | `client/src/modules/banks/public/`, `server/modules/banks/public/` |
| Javno | `/ob/:bankSlug` | `client/src/pages/ob/bank-detail-page/BankDetailPage.tsx` | Stranica banke | `10-javne-stranice-banaka.md` | u radu (`/omladinske-banke/:slug`; prijave, SDG i volonteri čekaju prijave; uplate, potrošnja i donatori čekaju finansije) | `client/src/modules/banks/public/`, `server/modules/banks/public/` |
| Javno | `/call/:slug, /conversion/:slug` | `client/src/pages/ob/call/CallView.tsx` | Detalji poziva |  | u radu (24.12.2026: `/pozivi/:slug` s podacima poziva, bankama i uređivanjem na stranici; dugme „Prijavi se“ po banci, kviz i `/conversion/:slug` ne. **Uraditi kasnije:** tekst iznad banaka na plavom pozivu upućuje na „Upravljačka zona → Kampus → Preduzetnici“; kad se Upravljačka zona prenese, provjeriti da put iz teksta postoji u novoj aplikaciji ili tekst uskladiti) | `client/src/modules/calls/page/` |
| Javno | `/crowdfunding/:slug` | `client/src/pages/crowdfunding/landing/components/CrowdfundingLandingPage.tsx` | Stranica kampanje |  | nije preneseno | |
| Javno | `/crowdfunding/:id?` | `client/src/pages/crowdfunding/Crowdfunding.tsx` | Donacije |  | nije preneseno | |
| Javno | `/ob/crowdfunding/success, /cancel` | `client/src/pages/PaymentSuccessPage.tsx`, `client/src/pages/PaymentCancelPage.tsx` | Ishod plaćanja donacije (Monri) |  | nije preneseno | |
| Javno | `/donation-confirm/:token` | `client/src/pages/donation-confirm.tsx` | Potvrda donacije |  | nije preneseno | |
| Javno | `/sigurnost-placanja` | `client/src/pages/sigurnost-placanja.tsx` | Sigurnost plaćanja | faza 1 | preneseno (23.12.2026; isti tekst, kartice i logotipi banke; fajlovi stranice nisu mijenjani do `82c0051f8`) | `client/src/modules/legal/`, `client/src/i18n/locales/bs/paymentSecurity.ts` |
| Javno | `/nasi-rezultati, /nasi-rezultati/:slug` | `client/src/pages/nasi-rezultati/NasiRezultatiPage.tsx`, `client/src/pages/nasi-rezultati/ArticleDetailPage.tsx` | Rezultati i članci |  | preneseno (25.12.2026, na `210f4a827`; stranica `/nasi-rezultati` od blokova s inline editorom, blok „Kategorije i članci“ i stranica članka. Dugme „Podijeli“ preneseno (mreže se otvaraju u novom tabu umjesto u malom prozoru). SEO podaci preneseni: ista polja, a oznake dobija svaki posjetilac, ne samo prepoznati roboti) | `client/src/modules/public-pages/results/`, `client/src/modules/articles/page/` |
| Javno | `/mob/:pageSlug` | `client/src/pages/dynamic-page/DynamicPage.tsx` | Stranice iz Buildera |  | nije preneseno | |
| Javno | `/privacy-policy, /terms-of-service` | `client/src/pages/privacy-policy.tsx`, `client/src/pages/terms-of-service.tsx` | Politika privatnosti, Uslovi korištenja | faza 1 | preneseno (tekst isti kao stari) | `client/src/modules/legal/` |
| Javno | `/help` | `client/src/pages/help-page/HelpPage.tsx` | Pomoć | faza 1 | djelimično (23.12.2026, na `/pomoc`; fajlovi stranice i podrške nisu mijenjani do `82c0051f8`. Radi: pitanja o računu i prijavi, obrazac „Kontaktiraj nas“ sa slikama, ograničenje slanja i skriveno polje. Nedostaje: tema „Grant aplikacije“ i pitanje o profilu (dolaze s tim modulima, jer odgovor mora opisivati ono što aplikacija radi), linkovi na Uputstvo (dolaze s Uputstvom), emailovi `support_ticket_created` timu podrške i pošiljaocu (faza 2: primalac bez računa), pregled poruka (red „Podrška“, faza 4). Izmijenjeno: umjesto sličica lista naziva slika; poslije slanja obrazac ostaje otvoren s porukom o uspjehu) | `client/src/modules/help/`, `server/modules/support/` |
| Javno | `/uputstvo` | `client/src/pages/user-manual/UserManualPage.tsx` | Uputstvo |  | nije preneseno | |
| Javno | `/kviz/:slug` | `client/src/pages/PublicQuizPage.tsx` | Javni kviz |  | preneseno 25.12.2026 | `client/src/modules/quizzes/page/` |
| Javno | `/forma/:slug, /forms/:formId` | `client/src/pages/forms/PublicFormSlugPage.tsx`, `client/src/pages/forms/FormPage.tsx` | Popunjavanje forme |  | nije preneseno | |
| Javno | `/profile/:profileSlug` | `client/src/pages/profile/ProfilePage.tsx` | Javni profil |  | nije preneseno | |
| Javno | `/volunteer-confirm, /confirm-volunteer` | `client/src/pages/confirm-volunteer/ConfirmVolunteerPage.tsx` | Potvrda volontiranja |  | nije preneseno | |
| Javno | `/epotvrda/:token` | `client/src/pages/EPotvrda/EPotvrdaConfirmation.tsx` | ePotvrda |  | nije preneseno | |
| Račun | `/register` | `client/src/pages/register.tsx` | Registracija | faza 1 · izmijenjeno | izmijenjeno (bez povratne adrese; telefon bez nule se odbija: čeka odluku (dio 6)) | `client/src/modules/auth/`, `server/modules/auth/` |
| Račun | `/auth/verify` | `client/src/pages/auth-verify.tsx` | Potvrda emaila kodom | faza 1 · izmijenjeno | izmijenjeno | `client/src/modules/auth/`, `server/modules/auth/` |
| Račun | `/onboarding` | `client/src/pages/onboarding.tsx` | Onboarding (3 koraka) | izmijenjeno | djelimično (korak 1 je u registraciji; interesovanja iz koraka 2: čeka odluku (dio 6)) | `client/src/modules/auth/`, `server/modules/auth/` |
| Račun | `/login` | `client/src/pages/login.tsx` | Prijava | faza 1 | djelimično (bez povratne adrese i poruke pri prekidu sesije suspendovane osobe: čeka odluku (dio 6)) | `client/src/modules/auth/`, `server/modules/auth/` |
| Račun | `/forgot-password` | `client/src/pages/forgot-password.tsx` | Zaboravljena lozinka | faza 1 | izmijenjeno (kod i nova lozinka na jednom ekranu; kod ima 8 cifara) | `client/src/modules/auth/`, `server/modules/auth/` |
| Račun | `/password-reset, /reset-password` | `client/src/pages/PasswordReset.tsx` | Nova lozinka | faza 1 | izmijenjeno (nova lozinka kodom; link s tokenom koji šalje system admin se provjerava pri otvaranju, bez prikaza imena i emaila) | `client/src/modules/auth/`, `server/modules/auth/` |
| Račun | `/admin/login` | `client/src/pages/admin-login.tsx` | Prijava admina |  | nije preneseno | |
| Račun | `/external/login, /register, /logout` | `client/src/pages/external/` | Vanjska integracija (SSO za partnere) | `06-sso.md`; na čekanju, klijent potvrđuje da li još treba | nije preneseno | |
| Admin | `/admin/forms…` | `client/src/pages/admin/forms/` | Forme: lista, nova, uređivanje, odgovori |  | nije preneseno | |
| Admin | `/ob/manage/:bankId` | obrisano u starom (`6a23fe807`) | Upravljanje jednom bankom; zamjenjuje je OB admin › Banke |  | ukinuto | |
| Admin | `/ob/payment-document/:id/:documentType` | `client/src/pages/ob/admin/paymentDocumentViewPage.tsx` | Pregled dokumenta plaćanja |  | nije preneseno | |
| Zona | `/zona/registracija/:applicationId` | `client/src/pages/zona/registration-form/RegistrationFormPage.tsx` | Registracijska forma odobrene prijave |  | nije preneseno | |
| Zona | `/zahtjev-za-placanje/…` | `client/src/pages/zahtjev-za-placanje.tsx` | Zahtjev za plaćanje: novi, uređivanje, pregled |  | nije preneseno | |
| Zona | `/zahtjev-za-refundaciju, /kupoprodajni-ugovor, /racun-predracun, /ugovor-o-djelu` | `client/src/features/payment-requests/` | Čarobnjaci za zahtjeve |  | nije preneseno | |
| Zona | `/zahtjev-za-rebalans/novi` | `client/src/pages/zona/tabs/new-rebalance/newRebalance.tsx` | Rebalans budžeta |  | nije preneseno | |
| Zona | `/zahtjev-za-period-aktivnosti/novi` | `client/src/components/management-zone/community-activities/newActivityPeriodRequest.tsx` | Period aktivnosti |  | nije preneseno | |
| Prijave | `/canvas-orange-skills/:id, /canvas-orange-storytelling/:id` | `client/src/features/application-wizard/orange/` | Narandžasti: faze Vještine i Storytelling |  | nije preneseno | |
| Prijave | `/stara-forma/…` | `client/src/pages/application-forms/` | Stare verzije formi prijave |  | nije preneseno | |
| Prijave | `/narandzasti-grant-pregled-aplikacija, /plavi-grant-pregled-aplikacija` | `client/src/pages/narandzasti-grant-pregled-aplikacija.tsx`, `client/src/pages/PlaviGrantPregledAplikacija.tsx` | Pregled liste prijava |  | nije preneseno | |

## 5. Novo u novom sistemu (nema u starom)

| Šta | Plan | Status |
|---|---|---|
| Osobe i ekrani (pristup po osobi: paketi i pojedinačne akcije) | faza 1 | urađeno |
| Paketi | faza 1 | urađeno |
| Osobe i banke (osoba × banka × godina) | s modulom Banke | urađeno (23.12.2026) |
| Seed system admina | faza 1 | urađeno |
| Kalendar: privatni i Mozaikov godišnji plan, s datumima iz poziva | `07-kalendar.md` | planirano (24.12.2026) |

## 6. Čeka odluku (poređenje sa starim, 23.12.2026)

Poređenje prenesenih dijelova sa starim kodom na `82c0051f8`. Ovo postoji u starom, u novom nema, a odluka nije zapisana. Ništa od ovoga se ne radi dok korisnica ne odluči: prenijeti (i uz koji modul) ili ukinuti.

| # | Dio | Šta nedostaje | Stari kod | Odluka |
|---|---|---|---|---|
| 1 | Korisnici | Pregled historije pristupa po osobi (novi je upisuje u `access_audit`, ali je ne prikazuje) | `client/src/pages/admin/user-management/modals/AccessHistoryModal.tsx`, `server/services/userAccessHistory.service.ts` | preneseno 23.12.2026 |
| 2 | Korisnici | Admin šalje osobi link za novu lozinku (važi 24 sata; obavijest `password_reset_by_admin`) | `server/services/users.service.ts:375-405` | preneseno 23.12.2026 |
| 3 | Korisnici | Brisanje osobe s anonimizacijom (najavljeno u `02-korak-2-racun.md`, „Audit i brisanje“) | `server/services/users.service.ts:407-539` | preneseno 23.12.2026 |
| 4 | Korisnici | Uređivanje podataka osobe (email, ime, spol, godina rođenja, grad, telefon) | `client/src/pages/admin/user-management/user-forms/UserForm.tsx`, `server/services/users.service.ts:632-669` | preneseno 23.12.2026 |
| 5 | Korisnici | Kreiranje osobe od strane admina (račun je odmah potvrđen) | `server/services/users.service.ts:550-592` | preneseno 23.12.2026 |
| 6 | Korisnici | Filteri Spol i Godište od–do; pretraga po ID-u (24.12.2026 zamijenjeno: godište je filter „Datum rođenja“, a pretraga po ID-u je uklonjena) | `client/src/pages/admin/user-management/components/SearchFiltersBar.tsx`, `server/services/users.service.ts:206-236` | preneseno 23.12.2026 |
| 7 | Račun | Povratak na traženu stranicu poslije prijave ili registracije (`returnUrl`, samo unutar aplikacije) i popunjen email ili ime iz adrese; koriste ga forme, kviz i prijava na poziv | `client/src/pages/login.tsx`, `client/src/pages/register.tsx`, `client/src/lib/safe-redirect.ts` | djelimično 25.12.2026 (`client/src/modules/auth/useReturnAfterSignIn.ts`): povratak kroz parametar `povratak`, koristi ga kviz; email se popunjava kad ga osoba upiše na kvizu, ali ne ide u adresu. Popunjeno ime dolazi s formama |
| 8 | Račun | Blokada po zemlji i po IP adresi; 20 neuspjelih pokušaja u 15 min blokira adresu na 1 sat | `server/geo-blocking-middleware.ts`, `shared/constants/ipAccess.const.ts:26-30` | preneseno 24.12.2026 (modul Sigurnost) |
| 9 | Račun | Telefon upisan bez nule (`61234567`) i `387…` stara forma pretvara u `+387…`; nova ih odbija | `client/src/pages/onboarding.tsx:104-126` | |
| 10 | Račun | Poruka osobi kojoj je sesija prekinuta jer je račun suspendovan ili obrisan; u novom samo završi na prijavi | `server/auth-jwt.ts:1099-1121`, `client/src/auth/auth.provider.tsx:91-113` | |
| 11 | Račun | Interesovanja (korak 2 starog onboardinga, obavezno bar jedno) | `client/src/pages/onboarding.tsx`, `shared/schema/validations.ts:402-404` | |
| 12 | Javne stranice | Obavještenje o kolačićima („Prihvati sve“, „Odbij sve“) i dugme „Postavke kolačića“ u Politici privatnosti; tekst Politike ih i dalje opisuje | `client/src/components/cookie-consent/CookieBanner.tsx`, `client/src/pages/legal/defaults/privacyPolicy.defaults.ts:9-11` | preneseno 24.12.2026 (`client/src/modules/cookie-consent/`), s dvije izmjene: obavještenje se otvara i posjetiocima, a Tag Manager se učitava tek poslije pristanka. Nisu preneseni događaji kviza, prijava i čestih pitanja (`client/src/utils/gtm.tracking.ts`); idu uz svoje module. Forme prijava i zahtjeva na telefonu kriju okruglo dugme, a „Postavke kolačića“ su im u listi „Svi koraci“ (`WizardShell.tsx`, `CookieSettingsButton.tsx`); prenijeti uz forme |
| 13 | Javne stranice | Footer s podacima Fondacije i linkovima na tri pravne stranice (u starom na stranicama doniranja i `/ob/landing-a`) | `client/src/components/footer/SimpleIntesaFooter.tsx` | |
| 14 | Tim banke i Ljudi | Pretraga u izboru banke (filter na Ljudima i dodavanje banke osobi); u novom je običan padajući izbor | `client/src/components/ob/admin/committee-people/components/BankPicker.tsx`, `PeopleFilters.tsx` | |
