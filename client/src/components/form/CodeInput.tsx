import { forwardRef, useImperativeHandle, useRef, type ChangeEvent, type ClipboardEvent, type KeyboardEvent } from "react";
import { useTranslation } from "react-i18next";
import { clearDigit, groupPositions, insertDigits, isFilled, toDigits, type CodeEdit } from "./codeDigits";
import type { GroupControlProps } from "./FieldGroup";

interface CodeInputProps {
  length: number;
  value: string;
  onChange: (value: string) => void;
  control: GroupControlProps;
}

/** Jedno polje po cifri; radi kucanje, brisanje, strelice, lijepljenje i ponuda koda s tastature mobitela. */
export const CodeInput = forwardRef<{ focus: () => void }, CodeInputProps>(function CodeInput(
  { length, value, onChange, control },
  ref,
) {
  const { t } = useTranslation();
  const inputs = useRef<(HTMLInputElement | null)[]>([]);
  const digits = toDigits(value, length);
  const groups = groupPositions(length);
  // Brzo kucanje stigne prije novog rendera, pa se izmjena računa iz zadnje vrijednosti, a ne iz one s ekrana.
  const latestValue = useRef(value);
  latestValue.current = value;
  const focusAt = (position: number) => inputs.current[position]?.focus();

  useImperativeHandle(ref, () => ({ focus: () => focusAt(0) }), []);

  function update(next: string): void {
    latestValue.current = next;
    onChange(next);
  }

  function applyEdit(edit: CodeEdit | null): void {
    if (!edit) return;
    update(edit.value);
    focusAt(edit.nextPosition);
  }

  function clearAt(position: number): void {
    update(clearDigit(latestValue.current, length, position));
  }

  const digitAt = (position: number) => toDigits(latestValue.current, length)[position];

  function handleChange(event: ChangeEvent<HTMLInputElement>, position: number): void {
    const typed = event.target.value;
    if (typed === "") return clearAt(position);
    const current = digitAt(position);
    // Tastatura mobitela ne javlja tipku: nova cifra stiže pored postojeće i zamjenjuje je.
    const isReplacement = isFilled(current) && typed.length === 2;
    applyEdit(insertDigits(latestValue.current, length, position, isReplacement ? typed.replace(current ?? "", "") : typed));
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>, position: number): void {
    const isShortcut = event.ctrlKey || event.metaKey || event.altKey;
    if (/^\d$/.test(event.key) && !isShortcut) {
      // Ista cifra preko postojeće ne izaziva `change`, a fokus svejedno mora na sljedeće polje.
      event.preventDefault();
      applyEdit(insertDigits(latestValue.current, length, position, event.key));
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      focusAt(position - 1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      focusAt(position + 1);
    } else if (event.key === "Backspace" && !isFilled(digitAt(position)) && position > 0) {
      event.preventDefault();
      clearAt(position - 1);
      focusAt(position - 1);
    }
  }

  function handlePaste(event: ClipboardEvent<HTMLInputElement>, position: number): void {
    event.preventDefault();
    applyEdit(insertDigits(latestValue.current, length, position, event.clipboardData.getData("text")));
  }

  const renderDigit = (position: number) => (
    <input
      key={position}
      ref={(element) => {
        inputs.current[position] = element;
      }}
      type="text"
      inputMode="numeric"
      autoComplete={position === 0 ? "one-time-code" : "off"}
      aria-label={t("code.digit", { position: position + 1, total: length })}
      aria-required="true"
      {...control}
      value={isFilled(digits[position]) ? digits[position] : ""}
      onChange={(event) => handleChange(event, position)}
      onKeyDown={(event) => handleKeyDown(event, position)}
      onPaste={(event) => handlePaste(event, position)}
      onFocus={(event) => event.target.select()}
      className="h-13 w-full max-w-12 min-w-digit rounded-field border border-field bg-card text-center text-xl font-bold aria-invalid:border-danger"
    />
  );

  return (
    <div className="flex flex-wrap justify-center gap-1 sm:gap-2">
      {groups.map((positions) => (
        <div key={positions[0]} className="flex min-w-min flex-1 justify-center gap-1 sm:gap-2">
          {positions.map(renderDigit)}
        </div>
      ))}
    </div>
  );
});
