import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { ACCOUNT_STATE } from "@shared/constants/user.const";
import type { UserListQuery } from "@shared/validation/user.schema";
import { queryKeys } from "../../api/queryKeys";
import { LoadError } from "../../components/ui/LoadError";
import { LoadingState } from "../../components/ui/LoadingState";
import { firstDayOfPeriod } from "../../i18n/period";
import { fetchUsers } from "./users.api";
import { StatCard } from "../../components/ui/StatCard";

const NEW_USERS_DAYS = 7;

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
