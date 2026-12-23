import type { BankStatus, MunicipalityType } from "../constants/bank.const";
import type { TeamRole } from "../constants/teamRole.const";
import type { BankYearBudget, BankYearDetails } from "../validation/bankYear.schema";
import type { CurrentUser } from "./authContract";

export interface BankListItem {
  id: number;
  place: string;
  municipalityType: MunicipalityType;
  code: string | null;
  status: BankStatus;
  /** Od najstarije. */
  years: number[];
  /** Tim u godini iz filtera, a bez filtera u tekućoj. */
  team: BankListTeamMember[];
}

export type BankListTeamMember = Pick<CurrentUser, "id" | "firstName" | "lastName">;

export interface BankDetails extends Omit<BankListItem, "years" | "team"> {
  foundedYear: number | null;
  address: string | null;
  version: number;
}

export interface CreatedBank {
  id: number;
}

export interface BankYear {
  municipalityType: MunicipalityType;
  /** Zajednička za podatke godine i budžet. */
  version: number;
  details: BankYearDetails;
  budget: BankYearBudget;
}

/** Verzija poslije čuvanja, da se može nastaviti s uređivanjem. */
export interface SavedBankYear {
  version: number;
}

export interface BankOption {
  id: number;
  place: string;
  status: BankStatus;
}

// Tim i Ljudi
export interface BankTeamMember extends CurrentUser {
  teamRole: TeamRole;
}

export interface TeamAssignment {
  bankId: number;
  place: string;
  teamRole: TeamRole;
}

/** Osoba i njene banke u jednoj godini. */
export interface BankPerson extends CurrentUser {
  /** Samo osoba s aktivnim računom može u tim. */
  isActive: boolean;
  assignments: TeamAssignment[];
}

/** Dodjele koje su stvarno upisane, i preskočene jer ih pravila ne dopuštaju. */
export interface BulkTeamAddResult {
  added: number;
  skipped: number;
}

export interface BulkTeamRemoveResult {
  removed: number;
}
