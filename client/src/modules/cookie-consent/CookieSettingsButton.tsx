import { useTranslation } from "react-i18next";
import { BUTTON_STYLE } from "../../components/ui/buttonStyles";
import { CookieIcon } from "../../components/ui/icons";
import { I18N_NAMESPACE } from "../../i18n/namespaces";
import { useCookieConsent } from "./CookieConsentContext";

/** Okruglo dugme u uglu, na svakoj stranici. */
export function CookieSettingsCornerButton({ isBesideDock }: { isBesideDock: boolean }) {
  const { t } = useTranslation(I18N_NAMESPACE.COOKIE_CONSENT);
  const { consent, isSettingsOpen, openSettings } = useCookieConsent();
  return (
    <button
      type="button"
      // Ostaje u DOM-u, da mu se fokus može vratiti kad se postavke zatvore.
      hidden={consent === null || isSettingsOpen}
      onClick={openSettings}
      aria-label={t("settings")}
      title={t("settings")}
      // Na uskom ekranu je uz ivicu „Šta čeka mene“, pa je dugme lijevo od njega.
      className={`fixed bottom-4 z-5 size-touch place-items-center rounded-full border border-divider bg-card text-muted shadow-panel transition-colors not-[[hidden]]:grid hover:text-ink lg:right-1 lg:size-control ${isBesideDock ? "right-11" : "right-3"}`}
    >
      <CookieIcon />
    </button>
  );
}

/** Dugme u Politici privatnosti, ispod dijela o kolačićima. */
export function CookieSettingsButton() {
  const { t } = useTranslation(I18N_NAMESPACE.COOKIE_CONSENT);
  const { openSettings } = useCookieConsent();
  return (
    <button type="button" onClick={openSettings} className={BUTTON_STYLE.secondary}>
      {t("settings")}
    </button>
  );
}
