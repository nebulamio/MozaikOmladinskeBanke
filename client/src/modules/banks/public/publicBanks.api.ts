import type { PublicBankDetails, PublicBankListItem, PublicBankYear } from "@shared/api/bankContract";
import type { ListResponse } from "@shared/api/listContract";
import { API_ROUTES, withSlug } from "@shared/constants/apiRoutes.const";
import type { PublicBankListQuery } from "@shared/validation/bank.schema";
import { apiGet } from "../../../api/apiClient";

const { LIST, DETAILS, YEAR } = API_ROUTES.PUBLIC_BANKS;

export const fetchPublicBanks = (query: Partial<PublicBankListQuery>) =>
  apiGet<ListResponse<PublicBankListItem>>(LIST, query);
export const fetchPublicBank = (slug: string) => apiGet<PublicBankDetails>(withSlug(DETAILS, slug));
export const fetchPublicBankYear = (slug: string, year: number) =>
  apiGet<PublicBankYear>(withSlug(YEAR, slug).replace(":year", String(year)));
