import { useTranslation } from "react-i18next";

export function LoadingState() {
  const { t } = useTranslation();
  return (
    <p role="status" className="py-10 text-center text-muted">
      {t("state.loading")}
    </p>
  );
}
