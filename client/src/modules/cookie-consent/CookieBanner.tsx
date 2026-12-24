import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "wouter";
import { CLIENT_ROUTE } from "../../app/clientRoutes.const";
import { Checkbox } from "../../components/form/Checkbox";
import { BUTTON_STYLE, ICON_BUTTON_STYLE } from "../../components/ui/buttonStyles";
import { CloseIcon } from "../../components/ui/icons";
import { I18N_NAMESPACE } from "../../i18n/namespaces";
import { useCookieConsent } from "./CookieConsentContext";
import { ALL_DENIED, ALL_GRANTED, CONSENT_CATEGORIES } from "./cookieConsent.const";

/** Visina obavještenja; za toliko stranica dobija mjesta na dnu (`index.css`, `AppLayout`), da ništa ne ostane ispod njega. */
const HEIGHT_VARIABLE = "--cookie-banner-height";

/** Otvoreno dok osoba ne izabere, a poslije samo kad sama otvori postavke. */
export function CookieBanner() {
  const { consent, isSettingsOpen } = useCookieConsent();
  return consent === null || isSettingsOpen ? <CookieBannerPanel /> : null;
}

function CookieBannerPanel() {
  const { t } = useTranslation([I18N_NAMESPACE.COOKIE_CONSENT, I18N_NAMESPACE.COMMON]);
  const { consent, settingsRequest, closeSettings, saveChoice } = useCookieConsent();
  const [draft, setDraft] = useState(consent ?? ALL_DENIED);
  const titleId = useId();
  const panel = useRef<HTMLElement>(null);
  const canClose = consent !== null;

  // Samo kad je osoba sama otvorila postavke; prvo obavještenje ne smije prekinuti ono što radi.
  useEffect(() => {
    if (settingsRequest > 0) panel.current?.focus();
  }, [settingsRequest]);

  useLayoutEffect(() => {
    const element = panel.current;
    if (!element) return;
    const { style } = document.documentElement;
    const observer = new ResizeObserver(() => style.setProperty(HEIGHT_VARIABLE, `${element.offsetHeight}px`));
    observer.observe(element);
    return () => {
      observer.disconnect();
      style.removeProperty(HEIGHT_VARIABLE);
    };
  }, []);

  return (
    <section
      ref={panel}
      tabIndex={-1}
      aria-labelledby={titleId}
      onKeyDown={(event) => {
        if (event.key === "Escape" && canClose) closeSettings();
      }}
      className="fixed inset-x-3 bottom-3 z-20 mx-auto flex max-h-[75dvh] max-w-page flex-col rounded-panel border border-divider bg-card shadow-side sm:bottom-4 [@media(max-height:30rem)]:overflow-y-auto"
    >
      <div className="flex items-center justify-between gap-3 px-4 pt-3">
        <h2 id={titleId} className="min-w-0 font-heading text-lg font-bold">
          {t("title")}
        </h2>
        {canClose && (
          <button type="button" onClick={closeSettings} aria-label={t("dialog.close", { ns: I18N_NAMESPACE.COMMON })} className={ICON_BUTTON_STYLE}>
            <CloseIcon />
          </button>
        )}
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto px-4 pt-1 pb-3 [@media(max-height:30rem)]:flex-none [@media(max-height:30rem)]:overflow-visible">
        <p className="text-muted">
          {t("intro")}{" "}
          <Link href={CLIENT_ROUTE.PRIVACY_POLICY} className="font-semibold text-brand-strong underline">
            {t("privacyPolicy")}
          </Link>
        </p>
        <ul className="mt-3 divide-y divide-divider rounded-card border border-divider">
          <li>
            <CategoryRow title={t("necessary.title")} description={t("necessary.description")} isChecked />
          </li>
          {CONSENT_CATEGORIES.map((category) => (
            <li key={category}>
              <CategoryRow
                title={t(`${category}.title`)}
                description={t(`${category}.description`)}
                isChecked={draft[category]}
                onChange={(isChecked) => setDraft((current) => ({ ...current, [category]: isChecked }))}
              />
            </li>
          ))}
        </ul>
      </div>
      {/* „Odbij sve“ i „Prihvati sve“ izgledaju isto, da izbor ne bude nametnut. */}
      <div className="grid grid-cols-2 gap-2 border-t border-divider px-4 py-3 sm:flex sm:justify-end">
        <button type="button" onClick={() => saveChoice(draft)} className={`${BUTTON_STYLE.secondary} max-sm:col-span-2`}>
          {t("saveChoice")}
        </button>
        <button type="button" onClick={() => saveChoice(ALL_DENIED)} className={BUTTON_STYLE.primary}>
          {t("rejectAll")}
        </button>
        <button type="button" onClick={() => saveChoice(ALL_GRANTED)} className={BUTTON_STYLE.primary}>
          {t("acceptAll")}
        </button>
      </div>
    </section>
  );
}

interface CategoryRowProps {
  title: string;
  description: string;
  isChecked: boolean;
  /** Bez ovoga je vrsta uvijek uključena. */
  onChange?: (isChecked: boolean) => void;
}

function CategoryRow({ title, description, isChecked, onChange }: CategoryRowProps) {
  const descriptionId = useId();
  return (
    <label className="flex min-h-touch items-center justify-between gap-4 px-3 py-2">
      <span className="min-w-0">
        <span className="block font-semibold">{title}</span>
        <span id={descriptionId} className="block text-hint text-muted">
          {description}
        </span>
      </span>
      <Checkbox
        aria-label={title}
        aria-describedby={descriptionId}
        checked={isChecked}
        disabled={!onChange}
        onChange={(event) => onChange?.(event.target.checked)}
      />
    </label>
  );
}
