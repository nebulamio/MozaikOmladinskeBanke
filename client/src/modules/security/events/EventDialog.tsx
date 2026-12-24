import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { SCREEN } from "@shared/access/catalog";
import type { SecurityEventListItem } from "@shared/api/securityContract";
import { displayRange } from "@shared/security/ipRange";
import { getApiErrorMessage } from "../../../api/getApiErrorMessage";
import { useSingleMutation } from "../../../api/useSingleMutation";
import { Alert } from "../../../components/ui/Alert";
import { BUTTON_STYLE } from "../../../components/ui/buttonStyles";
import { Detail, DetailList } from "../../../components/ui/DetailList";
import { Dialog } from "../../../components/ui/Dialog";
import { countryLabel } from "../../../i18n/countryLabel";
import { formatDateTime } from "../../../i18n/formatDate";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { fullName } from "../../access/fullName";
import { useScreenTexts } from "../../access/useScreenTexts";
import { useDeviceText } from "../components/cells";
import { reviewSecurityEvent } from "../security.api";

interface EventDialogProps {
  event: SecurityEventListItem;
  /** Upozorenje koje još nije pregledano, a osoba ima pravo da ga označi. */
  canReview: boolean;
  onReviewed: () => void;
  onClose: () => void;
}

export function EventDialog({ event, canReview, onReviewed, onClose }: EventDialogProps) {
  const { t } = useTranslation(I18N_NAMESPACE.SECURITY);
  const { title: screenTitle } = useScreenTexts(SCREEN.SECURITY_EVENTS);
  const device = useDeviceText(event.userAgent);
  const { run, isPending, error } = useSingleMutation(() => reviewSecurityEvent(event.id), onReviewed);
  const { person, metadata, reviewed, ip, countryCode, userAgent } = event;
  const { email, domain, range, previousRange, duration, attempts, method, path } = metadata;
  // Izmjena pravila govori o svojoj zemlji, a ne o onoj iz koje je napravljena.
  const country = metadata.countryCode ?? countryCode;

  const details: readonly { label: string; value: ReactNode; isWide?: boolean }[] = [
    { label: t("field.time"), value: formatDateTime(event.createdAt) },
    { label: t("field.person"), value: person && `${fullName(person)}, ${person.email}` },
    { label: t("field.email"), value: email !== person?.email && email },
    { label: t("field.address"), value: ip },
    { label: t("field.country"), value: country && countryLabel(country) },
    { label: t("field.device"), value: device },
    { label: t("field.range"), value: range && displayRange(range) },
    { label: t("field.previousRange"), value: previousRange !== range && previousRange && displayRange(previousRange) },
    { label: t("field.duration"), value: duration && t(`duration.${duration}`) },
    { label: t("field.domain"), value: domain },
    { label: t("field.attempts"), value: attempts },
    { label: t("field.request"), value: path && `${method ?? ""} ${path}` },
    {
      label: t("field.reviewed"),
      value: reviewed && t("whenAndWho", { date: formatDateTime(reviewed.at), name: fullName(reviewed.by) }),
    },
    { label: t("field.userAgent"), value: userAgent, isWide: true },
  ];

  return (
    <Dialog
      title={t(`eventType.${event.type}`)}
      eyebrow={screenTitle}
      layout="panel"
      onClose={onClose}
      footer={
        canReview && (
          <button type="button" onClick={run} aria-disabled={isPending} className={BUTTON_STYLE.primary}>
            {t("event.review")}
          </button>
        )
      }
    >
      <Alert tone="error">{error && getApiErrorMessage(error)}</Alert>
      <DetailList>
        {details.map(
          ({ label, value, isWide }) =>
            value && (
              <Detail key={label} label={label} isWide={isWide}>
                {value}
              </Detail>
            ),
        )}
      </DetailList>
    </Dialog>
  );
}
