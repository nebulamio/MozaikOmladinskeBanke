import { useTranslation } from "react-i18next";
import { ICON_BUTTON_STYLE } from "../../../components/ui/buttonStyles";
import { CloseIcon } from "../../../components/ui/icons";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { isForEveryone, type AssignedPackage } from "../packageAccess";

/** Paket osobe: zelena je dodijeljen, žuta je paket koji imaju svi. */
export function PackageCard({ item, onRemove }: { item: AssignedPackage; onRemove?: () => void }) {
  const { t } = useTranslation(I18N_NAMESPACE.USER_ACCESS);
  const isAutomatic = isForEveryone(item);
  const notes = [t("package.actionCount", { count: item.actions.length }), ...(isAutomatic ? [t("package.everyone")] : [])];

  return (
    <li
      className={`flex min-h-15 items-center justify-between gap-2 rounded-field border py-2 pl-3.5 ${isAutomatic ? "border-warning-line bg-warning-soft" : "border-success-line bg-success-soft"} ${onRemove ? "pr-1.5" : "pr-3.5"}`}
    >
      <div className="min-w-0">
        <p className="font-semibold wrap-anywhere">{item.name}</p>
        <p className="text-hint text-muted">{notes.join(" · ")}</p>
      </div>
      {onRemove && (
        <button
          type="button"
          aria-label={t("package.remove", { name: item.name })}
          onClick={onRemove}
          className={ICON_BUTTON_STYLE}
        >
          <CloseIcon className="size-4" />
        </button>
      )}
    </li>
  );
}

export const PACKAGE_GRID_STYLE = "grid gap-2 sm:grid-cols-2 xl:grid-cols-3";
