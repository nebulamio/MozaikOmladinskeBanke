import type { Path } from "react-hook-form";
import type { CallFormValues } from "@shared/validation/call.schema";
import { Checkbox } from "../../../components/form/Checkbox";
import type { CallForm } from "./useCallForm";

interface CallCheckboxProps {
  name: Extract<Path<CallFormValues>, "isStatusAutomatic" | "isBankCrowdfundingAllowed">;
  label: string;
  callForm: CallForm;
}

/** Izbor da ili ne; cijeli red je površina za dodir. */
export function CallCheckbox({ name, label, callForm }: CallCheckboxProps) {
  return (
    <label className="flex min-h-touch cursor-pointer items-center gap-2.5 sm:col-span-full">
      <Checkbox {...callForm.form.register(name)} />
      <span className="min-w-0">{label}</span>
    </label>
  );
}
