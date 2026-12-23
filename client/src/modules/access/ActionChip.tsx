import { useTranslation } from "react-i18next";
import { Checkbox } from "../../components/form/Checkbox";
import { LockIcon } from "../../components/ui/icons";
import { I18N_NAMESPACE } from "../../i18n/namespaces";

interface ActionChipProps {
  label: string;
  isOn: boolean;
  /** Paketi koji daju akciju; tada je uključena i ovdje se ne mijenja. */
  packageNames?: readonly string[];
  /** Bez ovoga je samo pregled. */
  onToggle?: (isOn: boolean) => void;
}

const CHIP_STYLE =
  "flex min-h-touch min-w-0 items-center gap-2 rounded-field border px-3 py-1.5 md:min-h-control has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-brand";

/** Jedna akcija: plava je pojedinačna, zelena s katancem dolazi iz paketa. */
export function ActionChip({ label, isOn, packageNames, onToggle }: ActionChipProps) {
  const { t } = useTranslation(I18N_NAMESPACE.ACCESS);
  if (packageNames) {
    return (
      <label className={`${CHIP_STYLE} border-success-line bg-success-soft`}>
        <input type="checkbox" checked disabled readOnly className="sr-only" />
        <LockTile />
        <span className="min-w-0 wrap-anywhere">
          {label}
          <span className="block text-hint text-success">
            <span className="sr-only">{t("picker.fromPackage")}: </span>
            {packageNames.join(", ")}
          </span>
        </span>
      </label>
    );
  }
  return (
    <label
      className={`${CHIP_STYLE} border-divider bg-card has-checked:border-brand has-checked:bg-surface ${onToggle ? "cursor-pointer" : "has-not-checked:text-muted"}`}
    >
      <Checkbox checked={isOn} disabled={!onToggle} onChange={(event) => onToggle?.(event.target.checked)} />
      <span className="min-w-0 wrap-anywhere">{label}</span>
    </label>
  );
}

export function LockTile() {
  return (
    <span className="grid size-5 shrink-0 place-items-center rounded bg-success text-on-brand">
      <LockIcon className="size-3" />
    </span>
  );
}
