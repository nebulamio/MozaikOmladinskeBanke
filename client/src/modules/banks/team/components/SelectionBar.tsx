import { useId, useRef } from "react";
import { useTranslation } from "react-i18next";
import { BULK_TEAM_PEOPLE_MAX } from "@shared/constants/teamRole.const";
import { Checkbox } from "../../../../components/form/Checkbox";
import { BUTTON_STYLE, TEXT_LINK_STYLE } from "../../../../components/ui/buttonStyles";
import { I18N_NAMESPACE } from "../../../../i18n/namespaces";

export type BulkAction = "add" | "remove";

interface SelectionBarProps {
  count: number;
  isPageSelected: boolean;
  /** Na stranici nema nikoga ko se može označiti. */
  isPageDisabled: boolean;
  onTogglePage: (isOn: boolean) => void;
  onClear: () => void;
  onStart: (action: BulkAction) => void;
}

/** Iznad liste: označavanje cijele stranice i radnje nad označenim osobama. */
export function SelectionBar({ count, isPageSelected, isPageDisabled, onTogglePage, onClear, onStart }: SelectionBarProps) {
  const { t } = useTranslation(I18N_NAMESPACE.BANKS);
  const { t: tCommon } = useTranslation();
  const pageLabel = useRef<HTMLLabelElement>(null);
  const statusId = useId();
  const isTooMany = count > BULK_TEAM_PEOPLE_MAX;
  function clear(): void {
    // Dugme nestaje zajedno s izborom, pa fokus ide na kvačicu koja ostaje.
    pageLabel.current?.control?.focus();
    onClear();
  }

  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-divider bg-row px-3.5 py-2">
      <label ref={pageLabel} className="flex min-h-touch cursor-pointer items-center gap-2.5 md:min-h-control">
        <Checkbox disabled={isPageDisabled} checked={isPageSelected} onChange={(event) => onTogglePage(event.target.checked)} />
        {t("bulk.selectPage")}
      </label>
      <p id={statusId} role="status" className="text-muted">
        {count > 0 && t(isTooMany ? "bulk.tooMany" : "bulk.selected", { count, max: BULK_TEAM_PEOPLE_MAX })}
      </p>
      {count > 0 && (
        <div className="flex flex-wrap items-center gap-2 max-sm:w-full sm:ml-auto">
          <button type="button" onClick={clear} className={`${TEXT_LINK_STYLE} px-2`}>
            {tCommon("dialog.undo")}
          </button>
          <button
            type="button"
            aria-disabled={isTooMany}
            aria-describedby={statusId}
            onClick={() => !isTooMany && onStart("add")}
            className={`${BUTTON_STYLE.primary} max-sm:flex-1`}
          >
            {t("bulk.add")}
          </button>
          <button
            type="button"
            aria-disabled={isTooMany}
            aria-describedby={statusId}
            onClick={() => !isTooMany && onStart("remove")}
            className={`${BUTTON_STYLE.dangerOutline} max-sm:flex-1`}
          >
            {t("bulk.remove")}
          </button>
        </div>
      )}
    </div>
  );
}
