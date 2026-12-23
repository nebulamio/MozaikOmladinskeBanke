import { useState } from "react";
import { useTranslation } from "react-i18next";
import type { ScreenKey } from "@shared/access/catalog";
import { ICON_BUTTON_STYLE } from "../../components/ui/buttonStyles";
import { Dialog } from "../../components/ui/Dialog";
import { MenuIcon } from "../../components/ui/icons";
import { PublicLinks } from "./PublicLinks";
import { ScreenNav } from "./ScreenNav";

interface MobileMenuProps {
  screens: readonly ScreenKey[];
  isSystemAdmin: boolean;
  /** Osoba koja nije prijavljena vidi samo javne stranice. */
  isSignedIn: boolean;
}

export function MobileMenu({ screens, isSystemAdmin, isSignedIn }: MobileMenuProps) {
  const { t } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const close = () => setIsOpen(false);

  return (
    <>
      <button
        type="button"
        aria-label={t("nav.menu")}
        aria-haspopup="dialog"
        onClick={() => setIsOpen(true)}
        className={`${ICON_BUTTON_STYLE} lg:hidden`}
      >
        <MenuIcon />
      </button>
      {isOpen && (
        <Dialog title={t("nav.menu")} layout="drawer" onClose={close}>
          <PublicLinks className={isSignedIn ? "mb-3 border-b border-sidebar-line pb-3" : ""} onNavigate={close} />
          {isSignedIn && <ScreenNav screens={screens} isSystemAdmin={isSystemAdmin} onNavigate={close} />}
        </Dialog>
      )}
    </>
  );
}
