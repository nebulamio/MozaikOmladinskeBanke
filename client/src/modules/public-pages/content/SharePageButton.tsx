import { useTranslation } from "react-i18next";
import type { PageBlock } from "@shared/validation/pageBlock.schema";
import { getBlockPageTitle } from "@shared/pages/pageTitle";
import { BUTTON_STYLE } from "../../../components/ui/buttonStyles";
import { ShareIcon } from "../../../components/ui/icons";
import { Popover } from "../../../components/ui/Popover";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { useIsEditing, usePageValue } from "../editor/PageContentContext";
import { ShareMenu } from "./ShareMenu";

interface ShareButtonProps {
  /** Javna adresa stranice. */
  path: string;
  title: string;
  className?: string;
}

/** Dugme „Podijeli“ uz desnu ivicu; širina reda treba kartici koja se na mobitelu otvara ispod njega. */
export function ShareButton({ path, title, className = "" }: ShareButtonProps) {
  const { t } = useTranslation(I18N_NAMESPACE.PUBLIC_PAGES);
  const url = `${window.location.origin}${path}`;
  return (
    <div className={`relative z-4 flex justify-end ${className}`}>
      <Popover
        label={t("share.button")}
        buttonClassName={BUTTON_STYLE.secondary}
        panelClassName="sm:w-56"
        trigger={
          <>
            <ShareIcon className="size-4" />
            {t("share.button")}
          </>
        }
      >
        {(close) => <ShareMenu url={url} title={title} onPick={close} />}
      </Popover>
    </div>
  );
}

interface SharePageButtonProps {
  /** Javna adresa stranice od blokova. */
  path: string;
  fallbackTitle: string;
}

/** Dugme „Podijeli“ iznad stranice od blokova; dok se stranica uređuje, ne prikazuje se. */
export function SharePageButton({ path, fallbackTitle }: SharePageButtonProps) {
  const isEditing = useIsEditing();
  const title = getBlockPageTitle(usePageValue<PageBlock[]>("blocks"), fallbackTitle);
  return isEditing ? null : <ShareButton path={path} title={title} className="pt-4" />;
}
