import type { CurrentUser } from "./authContract";
import type { BankOption, TeamAssignment } from "./bankContract";

/** Osoba i njene banke u jednoj godini. */
export interface UserBanks extends CurrentUser {
  /** Dodijelio ih je system admin. */
  assigned: Pick<BankOption, "id" | "place">[];
  /** Ima ih kroz ulogu u timu; ovdje se samo vide. */
  team: TeamAssignment[];
}
