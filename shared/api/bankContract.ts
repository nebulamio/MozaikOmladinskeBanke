import type { BankStatus, MunicipalityType } from "../constants/bank.const";
import type { BankYearBudget, BankYearDetails } from "../validation/bankYear.schema";

export interface BankListItem {
  id: number;
  place: string;
  municipalityType: MunicipalityType;
  code: string | null;
  status: BankStatus;
  /** Od najstarije. */
  years: number[];
}

export interface BankDetails extends Omit<BankListItem, "years"> {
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
