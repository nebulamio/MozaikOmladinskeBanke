import type { BankStatus, GrantType, MunicipalityType } from "../constants/bank.const";
import type { TeamRole } from "../constants/teamRole.const";
import type { BankYearBudget, BankYearDetails } from "../validation/bankYear.schema";
import type { PageImage } from "../validation/pageBlock.schema";
import type { Person } from "./authContract";

export interface BankListItem {
  id: number;
  place: string;
  /** Dio javne adrese. */
  slug: string;
  municipalityType: MunicipalityType;
  code: string | null;
  status: BankStatus;
  /** Od najstarije. */
  years: number[];
  /** Tim u godini iz filtera, a bez filtera u tekućoj. */
  team: BankListTeamMember[];
}

export type BankListTeamMember = Pick<Person, "id" | "firstName" | "lastName">;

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

// Javne stranice: bez emaila, telefona, protokola i ID-a osobe
export interface PublicBankListItem {
  slug: string;
  place: string;
  /** Logo iz najnovije godine: općine, a ako ga nema, banke. */
  logo: PageImage | null;
}

export interface PublicBankDetails extends PublicBankListItem {
  municipalityType: MunicipalityType;
  address: string | null;
  /** Javne godine, od najnovije. */
  years: number[];
}

export type PublicBankTeamMember = Pick<Person, "firstName" | "lastName"> & { teamRole: TeamRole };

export interface PublicBankYear extends Pick<BankYearDetails, "mayorName" | "representativeName" | "description"> {
  /** Planirani broj grantova; prazno dok ga banka ne upiše. */
  plannedGrants: Record<GrantType, number | null>;
  budget: BankYearBudget;
  team: PublicBankTeamMember[];
}

// Tim i Ljudi
export interface BankTeamMember extends Person {
  teamRole: TeamRole;
}

export interface TeamAssignment {
  bankId: number;
  place: string;
  teamRole: TeamRole;
}

/** Osoba i njene banke u jednoj godini. */
export interface BankPerson extends Person {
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
