import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import type { PageBlock } from "@shared/validation/pageBlock.schema";
import { getBlockPageTitle } from "@shared/pages/pageTitle";
import { BUTTON_STYLE } from "../../../components/ui/buttonStyles";
import { CheckIcon, LinkIcon, ShareIcon } from "../../../components/ui/icons";
import { Popover } from "../../../components/ui/Popover";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { useIsEditing, usePageValue } from "../editor/PageContentContext";
import { getShareLinks } from "./shareLinks";

const COPY_MESSAGE_MS = 2000;
const ITEM_STYLE = "flex min-h-touch w-full items-center gap-3 px-4 text-left hover:bg-row";

interface SharePageButtonProps {
  /** Javna adresa stranice od blokova. */
  path: string;
  fallbackTitle: string;
}

/** Dugme „Podijeli“ iznad stranice; dok se stranica uređuje, ne prikazuje se. */
export function SharePageButton({ path, fallbackTitle }: SharePageButtonProps) {
  const { t } = useTranslation(I18N_NAMESPACE.PUBLIC_PAGES);
  const isEditing = useIsEditing();
  const title = getBlockPageTitle(usePageValue<PageBlock[]>("blocks"), fallbackTitle);
  if (isEditing) return null;

  const url = `${window.location.origin}${path}`;
  return (
    <div className="relative z-4 flex justify-end pt-4">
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
        {(close) => (
          <ul className="py-1">
            {getShareLinks(url, title).map(({ name, href }) => (
              <li key={name}>
                <a href={href} target="_blank" rel="noopener noreferrer" onClick={close} className={ITEM_STYLE}>
                  {name}
                  <span className="sr-only"> ({t("link.newTab")})</span>
                </a>
              </li>
            ))}
            <li className="border-t border-soft">
              <CopyLinkButton url={url} />
            </li>
          </ul>
        )}
      </Popover>
    </div>
  );
}

type CopyResult = "copied" | "failed";

function CopyLinkButton({ url }: { url: string }) {
  const { t } = useTranslation(I18N_NAMESPACE.PUBLIC_PAGES);
  const [result, setResult] = useState<CopyResult | null>(null);
  const isCopied = result === "copied";

  // Greška ostaje do novog pokušaja, da se stigne pročitati.
  useEffect(() => {
    if (!isCopied) return;
    const timer = setTimeout(() => setResult(null), COPY_MESSAGE_MS);
    return () => clearTimeout(timer);
  }, [isCopied]);

  async function copy(): Promise<void> {
    setResult(null);
    try {
      await navigator.clipboard.writeText(url);
      setResult("copied");
    } catch {
      // Browser može zabraniti kopiranje.
      setResult("failed");
    }
  }

  return (
    <>
      <button type="button" onClick={() => void copy()} className={ITEM_STYLE}>
        {isCopied ? <CheckIcon className="size-4" /> : <LinkIcon className="size-4" />}
        {t(isCopied ? "share.copied" : "share.copy")}
      </button>
      <span role="status" className="sr-only">
        {isCopied && t("share.copied")}
      </span>
      <p role="alert" className="px-4 text-hint text-danger not-empty:pb-3">
        {result === "failed" && t("share.copyFailed")}
      </p>
    </>
  );
}
