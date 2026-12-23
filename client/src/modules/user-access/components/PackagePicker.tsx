import { useTranslation } from "react-i18next";
import type { ActionKey } from "@shared/access/catalog";
import type { PackageOption } from "@shared/api/accessContract";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { isForEveryone, type AssignedPackage } from "../packageAccess";

interface PackagePickerProps {
  /** Paketi koji se mogu dodijeliti. */
  options: readonly PackageOption[];
  /** Paketi koje osoba trenutno ima; samo za njih se zna koje akcije nose. */
  assigned: readonly AssignedPackage[];
  selectedIds: readonly number[];
  onChange: (packageIds: number[]) => void;
  /** Akcije koje osoba koja uređuje i sama ima. */
  editable: readonly ActionKey[];
}

export function PackagePicker({ options, assigned, selectedIds, onChange, editable }: PackagePickerProps) {
  const { t } = useTranslation(I18N_NAMESPACE.USER_ACCESS);

  /** Zašto se izbor paketa ne može mijenjati. */
  function lockReason(option: PackageOption): string | undefined {
    if (isForEveryone(option)) return t("package.everyone");
    const actions = assigned.find(({ id }) => id === option.id)?.actions ?? [];
    return actions.every((action) => editable.includes(action)) ? undefined : t("package.notHeld");
  }

  return (
    <fieldset className="rounded-card border border-line p-3">
      <legend className="px-1 font-semibold">{t("field.packages")}</legend>
      <div className="grid gap-x-5 gap-y-1 sm:grid-cols-2">
        {[...assigned.filter(isForEveryone), ...options].map((option) => {
          const { id, name } = option;
          const reason = lockReason(option);
          return (
            <label
              key={id}
              className="flex min-h-touch min-w-0 items-center gap-2 has-disabled:cursor-not-allowed has-disabled:text-muted"
            >
              <input
                type="checkbox"
                className="size-5 shrink-0 accent-brand-strong"
                checked={isForEveryone(option) || selectedIds.includes(id)}
                disabled={reason !== undefined}
                onChange={(event) =>
                  onChange(event.target.checked ? [...selectedIds, id] : selectedIds.filter((item) => item !== id))
                }
              />
              <span className="min-w-0 wrap-anywhere">
                {name}
                {reason && <span className="block text-hint">{reason}</span>}
              </span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
