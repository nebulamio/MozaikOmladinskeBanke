import { useTranslation } from "react-i18next";
import { BUTTON_STYLE, FLOATING_BUTTON_STYLE } from "../../components/ui/buttonStyles";
import { CookieIcon } from "../../components/ui/icons";
import { I18N_NAMESPACE } from "../../i18n/namespaces";
import { useCookieConsent } from "./CookieConsentContext";

/** Dugme u uglu, na svakoj stranici. */
export function CookieSettingsCornerButton({ hasDock }: { hasDock: boolean }) {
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
      // Na uskom ekranu je u samom uglu „Šta čeka mene“, pa je dugme iznad njega.
      className={`${FLOATING_BUTTON_STYLE} size-touch place-items-center rounded-panel border border-divider bg-card text-muted shadow-panel transition-colors not-[[hidden]]:grid hover:text-ink max-lg:right-3 lg:right-1 lg:bottom-4 lg:size-control ${hasDock ? "max-lg:bottom-18" : "max-lg:bottom-4"}`}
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
