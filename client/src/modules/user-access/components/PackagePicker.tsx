import { useTranslation } from "react-i18next";
import type { PackageOption, UserAccessDetails } from "@shared/api/accessContract";
import { Checkbox } from "../../../components/form/Checkbox";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";

interface PackagePickerProps {
  /** Paketi koje imaju svi; uključeni su i ne mijenjaju se. */
  forEveryone: readonly PackageOption[];
  assignable: UserAccessDetails["assignablePackages"];
  selectedIds: readonly number[];
  onChange: (packageIds: number[]) => void;
}

export function PackagePicker({ forEveryone, assignable, selectedIds, onChange }: PackagePickerProps) {
  const { t } = useTranslation(I18N_NAMESPACE.USER_ACCESS);
  const rows = [
    ...forEveryone.map(({ id, name }) => ({ id, name, isChecked: true, lockReason: t("package.everyone") })),
    ...assignable.map(({ id, name, canAssign }) => ({
      id,
      name,
      isChecked: selectedIds.includes(id),
      lockReason: canAssign ? undefined : t("package.notHeld"),
    })),
  ];

  return (
    <fieldset className="rounded-card border border-line p-3">
      <legend className="px-1 font-semibold">{t("field.packages")}</legend>
      <div className="grid gap-x-5 gap-y-1 sm:grid-cols-2">
        {rows.map(({ id, name, isChecked, lockReason }) => (
          <label
            key={id}
            className="flex min-h-touch min-w-0 items-center gap-2 has-disabled:cursor-not-allowed has-disabled:text-muted"
          >
            <Checkbox
              checked={isChecked}
              disabled={lockReason !== undefined}
              onChange={(event) =>
                onChange(event.target.checked ? [...selectedIds, id] : selectedIds.filter((item) => item !== id))
              }
            />
            <span className="min-w-0 wrap-anywhere">
              {name}
              {lockReason && <span className="block text-hint">{lockReason}</span>}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
