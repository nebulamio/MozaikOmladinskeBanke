import { useQuery } from "@tanstack/react-query";
import { queryKeys } from "../../../api/queryKeys";
import { fetchCallYears } from "../calls.api";

/** Godine koje ima bar jedna banka, od najnovije: samo za njih poziv može dobiti banke. */
export function useCallYears() {
  return useQuery({ queryKey: queryKeys.calls.years, queryFn: fetchCallYears });
}
