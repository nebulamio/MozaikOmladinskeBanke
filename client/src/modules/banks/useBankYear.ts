import { useQuery } from "@tanstack/react-query";
import { queryKeys } from "../../api/queryKeys";
import { fetchBankYear, type BankYearRef } from "./banks.api";

/** Kao `useBankDetails`: svako otvaranje čita sa servera, a otvorena forma se ne osvježava sama. */
export function useBankYear(ref: BankYearRef, options?: { refetchOnMount: "always" }) {
  return useQuery({
    queryKey: queryKeys.banks.year(ref.id, ref.year),
    queryFn: () => fetchBankYear(ref),
    gcTime: 0,
    staleTime: Infinity,
    ...options,
  });
}
