import { useQuery } from "@tanstack/react-query";
import { queryKeys } from "../../api/queryKeys";
import { fetchOwnLocation } from "./security.api";

/** Adresa i zemlja prijavljene osobe, da ne zabrani pristup sebi; dok se ne učita, provjerava samo server. */
export function useOwnLocation() {
  const { data } = useQuery({ queryKey: queryKeys.security.ownLocation, queryFn: fetchOwnLocation });
  return { ip: data?.ip ?? null, countryCode: data?.countryCode ?? null };
}
