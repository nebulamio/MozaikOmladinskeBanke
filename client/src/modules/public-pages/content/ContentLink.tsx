import type { CSSProperties, ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "wouter";
import { isInternalLink, isWebLink } from "@shared/validation/contentLink";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { useIsPreview } from "../editor/PageContentContext";

interface ContentLinkProps {
  link: string;
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
}

/** Link iz sadržaja: adresa u aplikaciji ostaje u istom tabu, a druga stranica se otvara u novom. U pregledu bloka tokom uređivanja ne vodi nigdje. */
export function ContentLink({ link, className, style, children }: ContentLinkProps) {
  const { t } = useTranslation(I18N_NAMESPACE.PUBLIC_PAGES);
  if (useIsPreview()) return <span className={className} style={style}>{children}</span>;
  if (isInternalLink(link)) {
    return (
      <Link href={link} className={className} style={style}>
        {children}
      </Link>
    );
  }
  const isExternal = isWebLink(link);
  return (
    <a href={link} className={className} style={style} {...(isExternal && { target: "_blank", rel: "noopener noreferrer" })}>
      {children}
      {isExternal && <span className="sr-only"> ({t("link.newTab")})</span>}
    </a>
  );
}
