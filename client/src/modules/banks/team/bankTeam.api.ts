import type { BankOption, BankPerson, BankTeamMember, BulkTeamAddResult, BulkTeamRemoveResult } from "@shared/api/bankContract";
import type { ListResponse } from "@shared/api/listContract";
import { API_ROUTES, withId } from "@shared/constants/apiRoutes.const";
import type {
  BankPeopleListQuery,
  BankTeamMemberInput,
  BulkTeamChange,
  TeamCandidatesQuery,
} from "@shared/validation/bankTeam.schema";
import { apiDelete, apiGet, apiPost, apiPostAction } from "../../../api/apiClient";
import { bankYearUrl, type BankYearRef } from "../banks.api";

export const fetchTeam = (ref: BankYearRef) => apiGet<BankTeamMember[]>(bankYearUrl(API_ROUTES.BANKS.YEAR_TEAM, ref));
export const addTeamMember = (ref: BankYearRef, member: BankTeamMemberInput) =>
  apiPostAction(bankYearUrl(API_ROUTES.BANKS.YEAR_TEAM, ref), member);
export const removeTeamMember = (ref: BankYearRef, userId: number) =>
  apiDelete(bankYearUrl(API_ROUTES.BANKS.YEAR_TEAM_MEMBER, ref).replace(":userId", String(userId)));

export const fetchBankPeople = (query: Partial<BankPeopleListQuery>) =>
  apiGet<ListResponse<BankPerson>>(API_ROUTES.BANK_PEOPLE.LIST, query);
export const fetchTeamCandidates = (query: Partial<TeamCandidatesQuery>) =>
  apiGet<ListResponse<BankPerson>>(API_ROUTES.BANK_PEOPLE.CANDIDATES, query);
export const fetchBankPerson = (id: number, year: number) =>
  apiGet<BankPerson>(withId(API_ROUTES.BANK_PEOPLE.DETAILS, id), { year });
export const fetchBankOptions = (year: number) => apiGet<BankOption[]>(API_ROUTES.BANKS.OPTIONS, { year });

export const addPeopleToBanks = (input: BulkTeamChange) =>
  apiPost<BulkTeamAddResult>(API_ROUTES.BANK_PEOPLE.BULK_ADD, input);
export const removePeopleFromBanks = (input: BulkTeamChange) =>
  apiPost<BulkTeamRemoveResult>(API_ROUTES.BANK_PEOPLE.BULK_REMOVE, input);
