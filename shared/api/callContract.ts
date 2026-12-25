import type { GrantType } from "../constants/bank.const";
import type { CallStatus } from "../constants/call.const";
import type { CallPageContent } from "../validation/callPage.schema";
import type { PageImage } from "../validation/pageBlock.schema";

/** Red liste u administraciji. */
export interface CallListItem {
  id: number;
  title: string;
  slug: string;
  grantType: GrantType;
  year: number;
  /** Status koji poziv ima sada: iz datuma prijava ili ručno izabran. */
  status: CallStatus;
  /** Zbir planova banaka poziva za godinu poziva i njegovu vrstu granta. */
  budget: number;
  bankCount: number;
  /** ISO vrijeme. */
  applicationStartAt: string | null;
  applicationEndAt: string | null;
}

/** Poziv kako ga čita forma: datumi s vremenom su u zoni aplikacije (`YYYY-MM-DDTHH:mm`). */
export interface CallDetails {
  id: number;
  /** Zadnja verzija; forma je vraća pri čuvanju. */
  version: number;
  title: string;
  slug: string;
  description: string;
  grantType: GrantType;
  year: number;
  /** Ručno izabran status, ne onaj iz datuma. */
  status: CallStatus;
  isStatusAutomatic: boolean;
  image: PageImage | null;
  applicationStartAt: string | null;
  applicationEndAt: string | null;
  crowdfundingStartAt: string | null;
  crowdfundingEndAt: string | null;
  isBankCrowdfundingAllowed: boolean;
  /** `YYYY-MM-DD`. */
  activityStartDate: string | null;
  activityEndDate: string | null;
  reportDeadlineDays: number | null;
  minTeamMembers: number | null;
  maxTeamMembers: number | null;
  minAge: number;
  maxAge: number | null;
  supportUrl: string | null;
  bankIds: number[];
}

export interface CreatedCall {
  id: number;
}

/** Banka koja se nudi u formi poziva, s planom za izabranu godinu i vrstu granta. */
export interface CallBankOption {
  id: number;
  place: string;
  budget: number;
  /** Planirani broj grantova; prazno dok ga banka ne upiše. */
  plannedCount: number | null;
}

/** Poziv na javnoj listi. */
export interface PublicCall {
  id: number;
  slug: string;
  title: string;
  description: string;
  grantType: GrantType;
  year: number;
  status: CallStatus;
  image: PageImage | null;
  /** ISO vrijeme. */
  applicationStartAt: string | null;
  applicationEndAt: string | null;
  budget: number;
  bankCount: number;
  /** Prazno za plavi poziv. */
  minTeamMembers: number | null;
  maxTeamMembers: number | null;
  minAge: number;
  /** Prazno: nema gornje granice. */
  maxAge: number | null;
}

/** Broj poziva po statusu, iznad javne liste. */
export type PublicCallStats = Record<CallStatus, number>;

export interface PublicCallBank {
  id: number;
  place: string;
  logo: PageImage | null;
  /** Plan banke za godinu i vrstu granta poziva. */
  budget: number;
}

export interface PublicCallDetails extends PublicCall {
  /** Poziv je otvoren i sada je unutar datuma prijava. */
  isAcceptingApplications: boolean;
  /** Po abecedi. */
  banks: PublicCallBank[];
  /** Bez sakrivenih blokova; `null` dok stranicu niko nije uređivao. */
  page: CallPageContent | null;
}

/** Cijeli sadržaj stranice poziva, za osobu koja uređuje. */
export interface CallPageDraft {
  /** `null` dok stranica nije nijednom sačuvana. */
  content: CallPageContent | null;
  version: number;
}
