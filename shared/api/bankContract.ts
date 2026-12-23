import type { BankStatus, MunicipalityType } from "../constants/bank.const";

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
