import type { CurrentUser } from "@shared/api/authContract";
import type { Account } from "./user.repository";

/** Samo polja koja klijent smije vidjeti. */
export function toCurrentUser(account: Account): CurrentUser {
  return {
    id: account.id,
    email: account.email,
    firstName: account.firstName,
    lastName: account.lastName,
    mustCompleteProfile: account.mustCompleteProfile,
  };
}
