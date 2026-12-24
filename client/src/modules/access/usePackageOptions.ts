import { useQuery } from "@tanstack/react-query";
import { queryKeys } from "../../api/queryKeys";
import { fetchPackageOptions } from "./access.api";

/** Paketi za filter i dodjelu. */
export function usePackageOptions() {
  return useQuery({ queryKey: queryKeys.packages.options, queryFn: fetchPackageOptions });
}
