import { useTranslation } from "react-i18next";
import { callPath } from "@shared/constants/call.const";
import { ShareIcon } from "../../../components/ui/icons";
import { Popover } from "../../../components/ui/Popover";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { ShareMenu } from "../../public-pages/content/ShareMenu";

const SHARE_BUTTON_STYLE =
  "inline-flex size-touch shrink-0 items-center justify-center rounded-field bg-soft text-ink transition-colors hover:bg-divider md:size-control";

/** Dijeljenje stranice poziva na društvenim mrežama, s kartice na listi. */
interface ShareCallButtonProps {
  slug: string;
  title: string;
  className?: string;
}

export function ShareCallButton({ slug, title, className = "" }: ShareCallButtonProps) {
  const { t } = useTranslation(I18N_NAMESPACE.CALL_LIST);
  const url = `${window.location.origin}${callPath(slug)}`;
  return (
    <Popover
      anchor="field"
      label={t("share.button", { title })}
      panelLabel={t("share.panel")}
      buttonClassName={`${SHARE_BUTTON_STYLE} ${className}`}
      trigger={<ShareIcon />}
    >
      {(close) => <ShareMenu url={url} title={title} onPick={close} />}
    </Popover>
  );
}
