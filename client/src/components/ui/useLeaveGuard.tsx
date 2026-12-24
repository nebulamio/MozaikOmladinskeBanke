import { useState, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { useTranslation } from "react-i18next";
import { ConfirmDialog } from "./ConfirmDialog";

interface LeaveGuard {
  setHasChanges: (hasChanges: boolean) => void;
  /** Radnja koja napušta formu; uz nesačuvane izmjene prvo pita. */
  leave: (action: () => void) => void;
  /** Pitanje se crta pored dijaloga s formom, ne u njemu. */
  question: ReactNode;
}

/** Pitanje prije zatvaranja ili promjene forme s nesačuvanim izmjenama. */
export function useLeaveGuard(startsWithChanges = false): LeaveGuard {
  const { t } = useTranslation();
  const [hasChanges, setHasChanges] = useState(startsWithChanges);
  const [waiting, setWaiting] = useState<{ action: () => void } | null>(null);

  return {
    setHasChanges,
    leave: (action) => (hasChanges ? setWaiting({ action }) : action()),
    question: waiting && (
      <ConfirmDialog
        title={t("dialog.leaveTitle")}
        text={t("dialog.leaveText")}
        confirmLabel={t("dialog.leaveConfirm")}
        isDangerous
        onConfirm={async () => undefined}
        onDone={() => {
          // Pitanje se zatvara prvo, da fokus poslije radnje ne ostane na dugmetu kojeg više nema.
          flushSync(() => setWaiting(null));
          waiting.action();
        }}
        onClose={() => setWaiting(null)}
      />
    ),
  };
}
