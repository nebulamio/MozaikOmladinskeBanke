---
name: mob-provjera-zavrsetka
description: Provjera prije nego što se kaže da je posao gotov ili prije commita — tsc, build, recenzenti, browser na desktopu i 390 px, poređenje sa starim sistemom. Koristi uvijek prije izvještaja „gotovo“ i prije commita.
---

# Prije „gotovo“

Ne tvrdi da nešto radi dok to nisi vidio u ovoj sesiji.

1. `npm run check` (tsc za server, klijent i shared) — izlazni kod 0.
2. `npm run build` — izlazni kod 0.
3. Recenzenti iz `.claude/agents/` koji odgovaraju izmjeni (lista u `CLAUDE.md`); ispravi nalaze ili ih jasno navedi.
4. Ekran: otvori u browseru na desktopu i na 390 px, prođi glavni tok, pogledaj snimak. Ako ekran postoji u prototipu (link u `docs/plan/02-korak-2-racun.md`, dio 7), uporedi snimak s njim i navedi razlike.
5. Ako se prenosi funkcija iz starog sistema: uporedi ponašanje sa starim kodom (skill `mob-tacnost`).
6. Izvještaj korisnici: šta je urađeno, šta je provjereno, šta nije i zašto. Neuspjeh se navodi s izlazom.
