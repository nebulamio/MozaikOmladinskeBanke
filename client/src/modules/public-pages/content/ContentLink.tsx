import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "wouter";
import { isInternalLink, isWebLink } from "@shared/validation/contentLink";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";

interface ContentLinkProps {
  link: string;
  className?: string;
  children: ReactNode;
}

/** Link iz sadržaja: adresa u aplikaciji ostaje u istom tabu, a druga stranica se otvara u novom. */
export function ContentLink({ link, className, children }: ContentLinkProps) {
  const { t } = useTranslation(I18N_NAMESPACE.PUBLIC_PAGES);
  if (isInternalLink(link)) {
    return (
      <Link href={link} className={className}>
        {children}
      </Link>
    );
  }
  const isExternal = isWebLink(link);
  return (
    <a href={link} className={className} {...(isExternal && { target: "_blank", rel: "noopener noreferrer" })}>
      {children}
      {isExternal && <span className="sr-only"> ({t("link.newTab")})</span>}
    </a>
  );
}
