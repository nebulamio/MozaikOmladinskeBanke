/** Prijavljena osoba kako je vidi klijent. */
export interface CurrentUser {
  id: number;
  email: string;
  firstName: string;
  lastName: string;
}

/** Odgovor na registraciju: račun čeka potvrdu emaila. */
export interface RegisterResponse {
  email: string;
}
