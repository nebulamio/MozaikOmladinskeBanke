import { Trans, useTranslation } from "react-i18next";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";

interface SentToProps {
  message: "verify.sentTo" | "verify.enterLatest" | "reset.sentTo";
  email: string;
}

/** Na koji email je kod poslan i koliko važi. */
export function SentTo({ message, email }: SentToProps) {
  const { t } = useTranslation(I18N_NAMESPACE.AUTH);
  return (
    <p className="mb-4 text-muted">
      <Trans t={t} i18nKey={message} values={{ email }} components={{ email: <b className="wrap-anywhere text-ink" /> }} />
    </p>
  );
}
