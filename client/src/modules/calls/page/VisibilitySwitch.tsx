import { Checkbox } from "../../../components/form/Checkbox";
import { usePageField } from "../../public-pages/editor/usePageField";

interface VisibilitySwitchProps {
  /** Putanja do `boolean` polja u sadržaju stranice. */
  name: string;
  label: string;
  className?: string;
}

/** Kvačica kojom osoba koja uređuje prikazuje ili sakriva dio stranice. */
export function VisibilitySwitch({ name, label, className = "" }: VisibilitySwitchProps) {
  const { field } = usePageField(name);
  return (
    <label className={`flex min-h-touch w-fit items-center gap-2 text-sm font-semibold ${className}`}>
      <Checkbox
        name={field.name}
        checked={field.value}
        onChange={(event) => field.onChange(event.target.checked)}
        onBlur={field.onBlur}
      />
      {label}
    </label>
  );
}
