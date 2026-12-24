import { useQuery } from "@tanstack/react-query";
import { queryKeys } from "../../api/queryKeys";
import { fetchOwnProfile } from "./account.api";

export function useOwnProfile() {
  return useQuery({ queryKey: queryKeys.account.profile, queryFn: fetchOwnProfile });
}
