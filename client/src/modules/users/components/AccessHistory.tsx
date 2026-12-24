import { useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { screenOf, type ActionKey } from "@shared/access/catalog";
import type { AccessChange, AccessHistoryItem } from "@shared/api/accessContract";
import { queryKeys } from "../../../api/queryKeys";
import { Pagination } from "../../../components/list/Pagination";
import { LoadError } from "../../../components/ui/LoadError";
import { LoadingState } from "../../../components/ui/LoadingState";
import { SectionTitle } from "../../../components/ui/SectionTitle";
import { formatDateTime } from "../../../i18n/formatDate";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { fullName } from "../../access/fullName";
import { fetchAccessHistory } from "../users.api";

const PAGE_SIZE = 10;

/** Ko je i kada osobi mijenjao pristup ili stanje računa; najnovije je prvo. */
export function AccessHistory({ userId }: { userId: number }) {
  const { t } = useTranslation(I18N_NAMESPACE.USERS);
  const [page, setPage] = useState(1);
  const query = { page, pageSize: PAGE_SIZE };
  const { data, error, isPlaceholderData, refetch } = useQuery({
    queryKey: queryKeys.users.accessHistory(userId, query),
    queryFn: () => fetchAccessHistory(userId, query),
    placeholderData: keepPreviousData,
  });

  return (
    <section className="mt-6">
      <SectionTitle>{t("history.title")}</SectionTitle>
      {!data ? (
        error ? <LoadError error={error} onRetry={() => void refetch()} /> : <LoadingState />
      ) : data.items.length === 0 ? (
        <p className="text-muted">{t("history.empty")}</p>
      ) : (
        <div aria-busy={isPlaceholderData} className={isPlaceholderData ? "opacity-60" : undefined}>
          <ol className="divide-y divide-soft rounded-field border border-divider">
            {data.items.map((item) => (
              <HistoryEntry key={item.id} item={item} />
            ))}
          </ol>
          <div className="mt-2 flex justify-end">
            <Pagination page={data.page} pageCount={Math.max(1, Math.ceil(data.total / data.pageSize))} onPageChange={setPage} />
          </div>
        </div>
      )}
    </section>
  );
}

function HistoryEntry({ item }: { item: AccessHistoryItem }) {
  const { t } = useTranslation(I18N_NAMESPACE.USERS);
  const { t: tAccess } = useTranslation(I18N_NAMESPACE.ACCESS);
  const { t: tBanks } = useTranslation(I18N_NAMESPACE.BANKS);
  const { type, createdAt, actor, packages, actions, banks, year, teamRole, fields } = item;

  function actionLabel(action: ActionKey): string {
    const screen = screenOf(action);
    return screen ? `${tAccess(`screen.${screen}`)}: ${tAccess(`action.${action}`)}` : action;
  }
  const banksLabel = [t("history.banks"), year !== null && t("history.year", { year }), teamRole && tBanks(`teamRole.${teamRole}`)]
    .filter(Boolean)
    .join(", ");

  return (
    <li className="px-3.5 py-2.5">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4">
        <p className="font-semibold">{t(`history.type.${type}`)}</p>
        <p className="text-hint text-muted">
          <time dateTime={createdAt}>{formatDateTime(createdAt)}</time>
          {" · "}
          {actor ? fullName(actor) : t("history.system")}
        </p>
      </div>
      <ChangeLines label={t("history.packages")} change={packages} />
      <ChangeLines label={t("history.actions")} change={{ added: actions.added.map(actionLabel), removed: actions.removed.map(actionLabel) }} />
      <ChangeLines label={banksLabel} change={banks} />
      {fields.length > 0 && (
        <p className="text-hint wrap-anywhere">
          {t("history.fields", { items: fields.map((field) => t(`history.field.${field}`)).join(", ") })}
        </p>
      )}
    </li>
  );
}

function ChangeLines({ label, change }: { label: string; change: AccessChange<string> }) {
  const { t } = useTranslation(I18N_NAMESPACE.USERS);
  const { added, removed } = change;
  if (added.length === 0 && removed.length === 0) return null;
  return (
    <div className="mt-1 text-hint wrap-anywhere">
      <p className="text-muted">{label}</p>
      {added.length > 0 && <p>{t("history.added", { items: added.join(", ") })}</p>}
      {removed.length > 0 && <p>{t("history.removed", { items: removed.join(", ") })}</p>}
    </div>
  );
}
