import { useTranslation } from "react-i18next";

/** Stoji umjesto sadržaja dok se modul ne napravi. */
export function PlaceholderNotice() {
  const { t } = useTranslation();
  return <p className="px-4 py-12 text-center text-muted">{t("placeholder.page")}</p>;
}
