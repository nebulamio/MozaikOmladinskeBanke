import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { ChevronIcon } from "../../../components/ui/icons";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";

interface CardIconSettingsProps {
  /** Redni broj kartice. */
  number: number;
  children: ReactNode;
}

/** Postavke ikone u kartici koja se uređuje; zatvorene dok ih osoba ne otvori. */
export function CardIconSettings({ number, children }: CardIconSettingsProps) {
  const { t } = useTranslation(I18N_NAMESPACE.PUBLIC_PAGES);
  return (
    <details className="group text-left">
      <summary className="flex min-h-touch cursor-pointer list-none items-center justify-between gap-3 text-sm font-semibold [&::-webkit-details-marker]:hidden">
        {t("setting.iconLook", { number })}
        <ChevronIcon className="size-4 shrink-0 transition-transform group-open:rotate-90" />
      </summary>
      <div className="space-y-3">{children}</div>
    </details>
  );
}
