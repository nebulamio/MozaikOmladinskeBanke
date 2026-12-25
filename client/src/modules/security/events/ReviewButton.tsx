import { useTranslation } from "react-i18next";
import type { SecurityEventListItem } from "@shared/api/securityContract";
import { getApiErrorMessage } from "../../../api/getApiErrorMessage";
import { useSingleMutation } from "../../../api/useSingleMutation";
import { CheckIcon } from "../../../components/ui/icons";
import { formatDateTime } from "../../../i18n/formatDate";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { RowButton } from "../components/RowButton";
import { reviewSecurityEvent } from "../security.api";

interface ReviewButtonProps {
  event: SecurityEventListItem;
  onStart: () => void;
  onReviewed: () => void;
  /** Poruka greške ide iznad liste, jer u ćeliji s dugmadima nema mjesta. */
  onFailed: (message: string) => void;
}

/** Označava upozorenje kao pregledano iz reda liste, bez otvaranja detalja. */
export function ReviewButton({ event, onStart, onReviewed, onFailed }: ReviewButtonProps) {
  const { t } = useTranslation(I18N_NAMESPACE.SECURITY);
  const { run, isPending } = useSingleMutation(async () => {
    onStart();
    try {
      await reviewSecurityEvent(event.id);
    } catch (error) {
      onFailed(getApiErrorMessage(error));
      throw error;
    }
  }, onReviewed);
  return (
    <RowButton
      label={t("event.reviewItem", { type: t(`eventType.${event.type}`), date: formatDateTime(event.createdAt) })}
      isDisabled={isPending}
      onClick={run}
    >
      <CheckIcon />
    </RowButton>
  );
}
