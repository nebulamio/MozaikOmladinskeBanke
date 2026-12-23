import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { APP_TIME_ZONE } from "@shared/constants/timeZone.const";
import { ACCOUNT_STATE } from "@shared/constants/user.const";
import type { UserListQuery } from "@shared/validation/access.schema";
import { queryKeys } from "../../api/queryKeys";
import { LoadError } from "../../components/ui/LoadError";
import { LoadingState } from "../../components/ui/LoadingState";
import { fetchUsers } from "./users.api";
import { StatCard } from "../../components/ui/StatCard";

const NEW_USERS_DAYS = 7;

/** `YYYY-MM-DD`, kako ga prima filter liste; `sv` piše datum baš tako. */
const ISO_DATE = new Intl.DateTimeFormat("sv", { timeZone: APP_TIME_ZONE });

/** Prvi dan perioda u koji se broji i današnji dan; računa se nad datumom, jer dan promjene sata nema 24 h. */
function firstDayOfPeriod(days: number): string {
  const today = new Date(ISO_DATE.format(Date.now()));
  today.setUTCDate(today.getUTCDate() - (days - 1));
  return today.toISOString().slice(0, "YYYY-MM-DD".length);
}

/** Za broj je dovoljan `total` iz liste, pa se traži samo jedan red. */
function useUserCount(filters: Partial<UserListQuery>) {
  const query = { ...filters, pageSize: 1 };
  return useQuery({
    queryKey: queryKeys.users.list(query),
    queryFn: () => fetchUsers(query),
    select: ({ total }) => total,
  });
}

/** Brojevi o računima; vidi ih ko vidi ekran Korisnici. */
export function UserStats() {
  const { t } = useTranslation();
  const active = useUserCount({ state: ACCOUNT_STATE.ACTIVE });
  const registered = useUserCount({ registeredFrom: firstDayOfPeriod(NEW_USERS_DAYS) });

  if (active.data !== undefined && registered.data !== undefined) {
    return (
      <dl className="grid gap-3 sm:grid-cols-2">
        <StatCard label={t("home.activeUsers")} value={active.data} />
        <StatCard label={t("home.newUsers", { days: NEW_USERS_DAYS })} value={registered.data} />
      </dl>
    );
  }
  const failed = [active, registered].find(({ error }) => error !== null);
  if (failed) return <LoadError error={failed.error} onRetry={() => void failed.refetch()} />;
  return <LoadingState />;
}
