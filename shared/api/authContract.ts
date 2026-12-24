/** Osoba kako je vide liste i paneli. */
export interface Person {
  id: number;
  email: string;
  firstName: string;
  lastName: string;
}

/** Prijavljena osoba kako je vidi klijent. */
export interface CurrentUser extends Person {
  /** Račun bez ličnih podataka (uvezen ili ga je napravio system admin): do dopune radi samo ekran „Dopuni podatke“. */
  mustCompleteProfile: boolean;
}

/** Odgovor na registraciju: račun čeka potvrdu emaila. */
export interface RegisterResponse {
  email: string;
}
