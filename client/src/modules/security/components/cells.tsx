import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import type { AddedBy } from "@shared/api/securityContract";
import { countryLabel } from "../../../i18n/countryLabel";
import { formatDate, formatDateTime } from "../../../i18n/formatDate";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { fullName } from "../../access/fullName";
import { describeUserAgent } from "../describeUserAgent";

/** Glavni podatak i ispod njega sporedni, sitnije; prazan sporedni se ne prikazuje. */
export function StackedCell({ title, notes = [], isStrong = false }: { title: ReactNode; notes?: readonly ReactNode[]; isStrong?: boolean }) {
  return (
    <div className="min-w-0">
      <div className={`wrap-anywhere ${isStrong ? "font-semibold" : ""}`}>{title}</div>
      {notes.map(
        (note, index) =>
          note && (
            <p key={index} className="text-hint wrap-anywhere text-muted">
              {note}
            </p>
          ),
      )}
    </div>
  );
}

export function useDeviceText(userAgent: string | null): string | null {
  const { t } = useTranslation(I18N_NAMESPACE.SECURITY);
  if (!userAgent) return null;
  const { device, isMobile } = describeUserAgent(userAgent);
  return isMobile ? t("mobile", { device }) : device;
}

/** IP adresa, a ispod zemlja i uređaj. */
export function LocationCell({ ip, countryCode, userAgent }: { ip: string | null; countryCode: string | null; userAgent: string | null }) {
  const { t } = useTranslation(I18N_NAMESPACE.SECURITY);
  const device = useDeviceText(userAgent);
  return <StackedCell title={ip ?? t("unknown")} notes={[countryCode && countryLabel(countryCode), device]} />;
}

/** Kada je red dodan i ko ga je dodao. */
export function AddedCell({ item, systemLabel }: { item: AddedBy; systemLabel: string }) {
  return (
    <StackedCell title={formatDate(item.createdAt)} notes={[item.createdBy ? fullName(item.createdBy) : systemLabel]} />
  );
}

export const TimeCell = ({ at }: { at: string }) => <span className="whitespace-nowrap">{formatDateTime(at)}</span>;
