import { useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { ACTION } from "@shared/access/catalog";
import type { SuspiciousAddress } from "@shared/api/securityContract";
import { SUSPICIOUS_ADDRESS_STATUS, type SuspiciousAddressStatus } from "@shared/constants/ipAccess.const";
import { coversIp, displayRange } from "@shared/security/ipRange";
import { queryKeys } from "../../../api/queryKeys";
import type { Column } from "../../../components/list/DataTable";
import { ListView } from "../../../components/list/ListView";
import { useListQuery } from "../../../components/list/useListQuery";
import { LockIcon } from "../../../components/ui/icons";
import { Tag } from "../../../components/ui/Tag";
import { countryLabel } from "../../../i18n/countryLabel";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { useCan } from "../../access/useMyAccess";
import { StackedCell, TimeCell } from "../components/cells";
import { RowButton } from "../components/RowButton";
import { fetchSuspiciousAddresses } from "../security.api";
import { useOwnLocation } from "../useOwnLocation";
import type { SecurityListProps } from "../useSecurityDone";
import { BlockDialog, type BlockTarget } from "./BlockDialog";
import { SuspiciousFilters, type SuspiciousListFilters } from "./SuspiciousFilters";

const TONE_BY_STATUS = {
  [SUSPICIOUS_ADDRESS_STATUS.OPEN]: "warning",
  [SUSPICIOUS_ADDRESS_STATUS.BLOCKED]: "danger",
  [SUSPICIOUS_ADDRESS_STATUS.EXCEPTED]: "neutral",
} as const satisfies Record<SuspiciousAddressStatus, string>;

/** Adrese s neuspjelim prijavama i registracijama; odavde se blokiraju i duže nego što to radi automatska blokada. */
export function SuspiciousList({ onDone, onStart }: SecurityListProps) {
  const { t } = useTranslation(I18N_NAMESPACE.SECURITY);
  const canEdit = useCan(ACTION.SECURITY_IP_ACCESS_EDIT);
  const { ip: ownIp } = useOwnLocation();
  const { query, filters, setFilters, setPage } = useListQuery<SuspiciousListFilters>();
  const [target, setTarget] = useState<BlockTarget | null>(null);
  const addresses = useQuery({
    queryKey: queryKeys.security.suspiciousAddresses(query),
    queryFn: () => fetchSuspiciousAddresses(query),
    placeholderData: keepPreviousData,
  });

  function openForm({ range, failedLogins, blockedRegistrations }: SuspiciousAddress): void {
    onStart();
    const reason = t("block.suggestedReason", { total: failedLogins + blockedRegistrations });
    setTarget({ kind: "create", range: displayRange(range), reason });
  }

  const columns: readonly Column<SuspiciousAddress>[] = [
    {
      key: "range",
      header: t("field.address"),
      cell: ({ range, countryCode }) => (
        <StackedCell
          isStrong
          title={displayRange(range)}
          notes={[countryCode && countryLabel(countryCode), coversIp(range, ownIp) && t("block.yours")]}
        />
      ),
    },
    {
      key: "attempts",
      header: t("field.attempts"),
      cell: ({ failedLogins, blockedRegistrations }) =>
        t("attempts.counts", { logins: failedLogins, registrations: blockedRegistrations }),
    },
    { key: "lastAt", header: t("field.lastAttempt"), cell: ({ lastAt }) => <TimeCell at={lastAt} /> },
    {
      key: "status",
      header: t("field.status"),
      cell: ({ status }) => (
        <Tag tone={TONE_BY_STATUS[status]} hasDot>
          {t(`addressStatus.${status}`)}
        </Tag>
      ),
    },
    {
      key: "operations",
      header: t("field.operations"),
      isActions: true,
      cell: (address) =>
        canEdit &&
        address.status === SUSPICIOUS_ADDRESS_STATUS.OPEN &&
        !coversIp(address.range, ownIp) && (
          <RowButton
            label={t("block.createItem", { range: displayRange(address.range) })}
            onClick={() => openForm(address)}
          >
            <LockIcon />
          </RowButton>
        ),
    },
  ];

  return (
    <>
      <SuspiciousFilters filters={filters} onChange={setFilters} />
      <ListView
        caption={t("accessView.suspicious")}
        query={addresses}
        columns={columns}
        rowKey={({ range }) => range}
        onPageChange={setPage}
      />
      {target && (
        <BlockDialog
          target={target}
          onSaved={(range) => {
            setTarget(null);
            onDone(t("block.created", { range }));
          }}
          onClose={() => setTarget(null)}
        />
      )}
    </>
  );
}
