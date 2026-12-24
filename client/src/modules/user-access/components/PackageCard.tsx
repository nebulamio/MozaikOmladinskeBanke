import { useTranslation } from "react-i18next";
import type { PackageWithActions } from "@shared/api/accessContract";
import { isTeamRolePackage } from "@shared/constants/package.const";
import { ICON_BUTTON_STYLE } from "../../../components/ui/buttonStyles";
import { CloseIcon } from "../../../components/ui/icons";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { isForEveryone } from "../packageAccess";

/** Paket osobe: zelena je dodijeljen, žuta je paket koji osoba ima bez dodjele (imaju ga svi ili dolazi s ulogom u timu). */
export function PackageCard({ item, onRemove }: { item: PackageWithActions; onRemove?: () => void }) {
  const { t } = useTranslation(I18N_NAMESPACE.USER_ACCESS);
  const origin = isForEveryone(item)
    ? t("package.everyone")
    : isTeamRolePackage(item.systemKey)
      ? t("package.teamRole")
      : null;
  const isAutomatic = origin !== null;
  const notes = [t("package.actionCount", { count: item.actions.length }), ...(isAutomatic ? [origin] : [])];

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
