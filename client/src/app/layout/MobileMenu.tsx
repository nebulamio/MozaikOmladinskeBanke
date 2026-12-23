import { useState } from "react";
import { useTranslation } from "react-i18next";
import type { ScreenKey } from "@shared/access/catalog";
import { ICON_BUTTON_STYLE } from "../../components/ui/buttonStyles";
import { Dialog } from "../../components/ui/Dialog";
import { MenuIcon } from "../../components/ui/icons";
import { ScreenNav } from "./ScreenNav";

export function MobileMenu({ screens }: { screens: readonly ScreenKey[] }) {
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
          <ScreenNav screens={screens} onNavigate={close} />
        </Dialog>
      )}
    </>
  );
}
