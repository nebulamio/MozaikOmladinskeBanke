import { useEffect, useId, useRef, useState, type ChangeEvent } from "react";
import { useTranslation } from "react-i18next";
import { ErrorKey, type ErrorKeyValue } from "@shared/constants/errorKeys.const";
import {
  SUPPORT_ATTACHMENT_MAX_BYTES,
  SUPPORT_ATTACHMENT_MAX_COUNT,
  SUPPORT_ATTACHMENT_TYPES,
} from "@shared/constants/support.const";
import { FieldError } from "../../components/form/FieldLabel";
import { BUTTON_STYLE, ICON_BUTTON_STYLE } from "../../components/ui/buttonStyles";
import { CloseIcon, ImageIcon } from "../../components/ui/icons";
import { getErrorMessage } from "../../i18n/errorMessage";
import { I18N_NAMESPACE } from "../../i18n/namespaces";

interface AttachmentPickerProps {
  files: readonly File[];
  onChange: (files: File[]) => void;
}

/** Ista pravila kao na serveru; izbor koji ih krši se ne dodaje. */
function findError(current: readonly File[], added: readonly File[]): ErrorKeyValue | null {
  if (added.some((file) => !SUPPORT_ATTACHMENT_TYPES.some((type) => type === file.type))) {
    return ErrorKey.IMAGE.NOT_SUPPORTED;
  }
  if (added.some((file) => file.size > SUPPORT_ATTACHMENT_MAX_BYTES)) return ErrorKey.SUPPORT.ATTACHMENT_TOO_LARGE;
  if (current.length + added.length > SUPPORT_ATTACHMENT_MAX_COUNT) return ErrorKey.SUPPORT.TOO_MANY_ATTACHMENTS;
  return null;
}

/** Stalan ključ reda: dva fajla mogu imati isto ime, a mjesto u listi se mijenja uklanjanjem. */
const fileKeys = new WeakMap<File, number>();
let nextFileKey = 0;
function keyOf(file: File): number {
  const key = fileKeys.get(file) ?? nextFileKey++;
  fileKeys.set(file, key);
  return key;
}

const FOCUS_TARGET = { PICKER: "picker", LAST_FILE: "lastFile" } as const;
type FocusTarget = (typeof FOCUS_TARGET)[keyof typeof FOCUS_TARGET];

/** Slike uz poruku (nisu obavezne): izbor, lista izabranih i uklanjanje. */
export function AttachmentPicker({ files, onChange }: AttachmentPickerProps) {
  const { t } = useTranslation(I18N_NAMESPACE.HELP);
  const labelId = useId();
  const hintId = useId();
  const errorId = useId();
  const [error, setError] = useState<string>();
  const [announcement, setAnnouncement] = useState("");
  const isFull = files.length >= SUPPORT_ATTACHMENT_MAX_COUNT;
  const picker = useRef<HTMLInputElement>(null);
  const lastRemoveButton = useRef<HTMLButtonElement>(null);
  const [focusTarget, setFocusTarget] = useState<FocusTarget | null>(null);

  // Kontrola koja je imala fokus nestaje (uklonjen red, ili dugme za izbor kad je lista puna), pa fokus ide na susjednu.
  useEffect(() => {
    if (focusTarget === null) return;
    (focusTarget === FOCUS_TARGET.PICKER ? picker : lastRemoveButton).current?.focus();
    setFocusTarget(null);
  }, [focusTarget]);

  function addFiles({ target }: ChangeEvent<HTMLInputElement>): void {
    const added = [...(target.files ?? [])];
    // Isti fajl se smije izabrati ponovo, npr. poslije uklanjanja.
    target.value = "";
    if (added.length === 0) return;
    const errorKey = findError(files, added);
    setError(errorKey ? getErrorMessage(errorKey) : undefined);
    if (errorKey) return;
    setAnnouncement(t("contact.attachmentsAdded", { count: added.length }));
    if (files.length + added.length >= SUPPORT_ATTACHMENT_MAX_COUNT) setFocusTarget(FOCUS_TARGET.LAST_FILE);
    onChange([...files, ...added]);
  }

  function removeFile(index: number, name: string): void {
    setError(undefined);
    setAnnouncement(t("contact.attachmentRemoved", { name }));
    setFocusTarget(FOCUS_TARGET.PICKER);
    onChange(files.filter((_, position) => position !== index));
  }

  return (
    <div role="group" aria-labelledby={labelId} className="flex min-w-0 flex-col gap-1.5">
      <p id={labelId} className="font-semibold">
        {t("contact.attachments")}
      </p>
      {files.length > 0 && (
        <ul className="space-y-1.5">
          {files.map((file, index) => (
            <li
              key={keyOf(file)}
              className="flex items-center gap-2 rounded-field border border-divider bg-row pl-3"
            >
              <ImageIcon className="size-4 shrink-0 text-muted" />
              <span className="min-w-0 flex-1 truncate">{file.name}</span>
              <button
                ref={index === files.length - 1 ? lastRemoveButton : undefined}
                type="button"
                aria-label={t("contact.removeAttachment", { name: file.name })}
                onClick={() => removeFile(index, file.name)}
                className={ICON_BUTTON_STYLE}
              >
                <CloseIcon className="size-4" />
              </button>
            </li>
          ))}
        </ul>
      )}
      {!isFull && (
        <label
          className={`${BUTTON_STYLE.secondary} cursor-pointer self-start has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-brand`}
        >
          <ImageIcon className="size-4" />
          {t("contact.addAttachments")}
          <input
            ref={picker}
            type="file"
            multiple
            accept={SUPPORT_ATTACHMENT_TYPES.join(",")}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? `${errorId} ${hintId}` : hintId}
            onChange={addFiles}
            className="sr-only"
          />
        </label>
      )}
      <p id={hintId} className="text-hint text-muted">
        {t("contact.attachmentsHint")}
      </p>
      <div role="alert">
        <FieldError id={errorId} message={error} />
      </div>
      <p role="status" className="sr-only">
        {announcement}
      </p>
    </div>
  );
}
