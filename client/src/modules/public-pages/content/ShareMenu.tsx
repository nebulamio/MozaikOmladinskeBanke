import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { CheckIcon, LinkIcon } from "../../../components/ui/icons";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { getShareLinks } from "./shareLinks";

const COPY_MESSAGE_MS = 2000;
const ITEM_STYLE = "flex min-h-touch w-full items-center gap-3 px-4 text-left -outline-offset-2 hover:bg-row";

interface ShareMenuProps {
  url: string;
  /** Naslov koji mreža prikaže uz link. */
  title: string;
  /** Poslije izbora mreže kartica se zatvara. */
  onPick: () => void;
}

/** Sadržaj kartice za dijeljenje: društvene mreže i kopiranje linka. */
export function ShareMenu({ url, title, onPick }: ShareMenuProps) {
  const { t } = useTranslation(I18N_NAMESPACE.PUBLIC_PAGES);
  return (
    <ul className="py-1">
      {getShareLinks(url, title).map(({ name, href }) => (
        <li key={name}>
          <a href={href} target="_blank" rel="noopener noreferrer" onClick={onPick} className={ITEM_STYLE}>
            {name}
            <span className="sr-only"> ({t("link.newTab")})</span>
          </a>
        </li>
      ))}
      <li className="border-t border-soft">
        <CopyLinkButton url={url} />
      </li>
    </ul>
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
