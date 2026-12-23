import { useTranslation } from "react-i18next";
import { ACCESS_CATALOG, withViewActions, type ActionKey, type CatalogScreen } from "@shared/access/catalog";
import { Checkbox } from "../../components/form/Checkbox";
import { I18N_NAMESPACE } from "../../i18n/namespaces";

interface ActionPickerProps {
  selected: readonly ActionKey[];
  onChange: (actions: ActionKey[]) => void;
  /** Akcije koje su uključene i ne mogu se isključiti, s nazivima paketa iz kojih dolaze. */
  lockedBy?: ReadonlyMap<ActionKey, readonly string[]>;
  /** Akcije koje ova osoba smije mijenjati; ostale su onemogućene. */
  editable: readonly ActionKey[];
}

/** Izbor akcija po modulu i ekranu. Pregled se uključuje sam uz drugu akciju, a njegovo gašenje gasi cijeli ekran. */
export function ActionPicker({ selected, onChange, lockedBy = new Map(), editable }: ActionPickerProps) {
  const { t } = useTranslation(I18N_NAMESPACE.ACCESS);

  function toggle({ viewAction, otherActions }: CatalogScreen, action: ActionKey, isOn: boolean): void {
    if (isOn) return onChange(withViewActions([...selected, action]));
    const kept = selected.filter((key) => key !== action);
    // Pregled koji daje paket ovdje se ne vidi kao pojedinačan, pa ne smije ostati upisan bez druge akcije.
    const hasOther = otherActions.some((key) => kept.includes(key));
    const dropsScreen = action === viewAction || (!hasOther && lockedBy.has(viewAction));
    onChange(dropsScreen ? kept.filter((key) => key !== viewAction && !otherActions.includes(key)) : kept);
  }

  /** Gašenje pregleda gasi cijeli ekran, pa nije moguće dok je na njemu akcija koju osoba ne smije mijenjati. */
  function canToggle({ viewAction, otherActions }: CatalogScreen, action: ActionKey): boolean {
    if (!editable.includes(action)) return false;
    return action !== viewAction || otherActions.every((key) => !selected.includes(key) || editable.includes(key));
  }

  return (
    <div className="space-y-4">
      {ACCESS_CATALOG.map(({ module, screens }) => (
        <section key={module} className="space-y-3">
          <h3 className="font-heading font-bold">{t(`module.${module}`)}</h3>
          {screens.map((entry) => (
            <fieldset key={entry.screen} className="rounded-card border border-line p-3">
              <legend className="px-1 font-semibold">{t(`screen.${entry.screen}`)}</legend>
              <div className="flex flex-wrap gap-x-5 gap-y-1">
                {[entry.viewAction, ...entry.otherActions].map((action) => {
                  const sources = lockedBy.get(action);
                  return (
                    <label
                      key={action}
                      className="flex min-h-touch min-w-0 items-center gap-2 has-disabled:cursor-not-allowed has-disabled:text-muted"
                    >
                      <Checkbox
                        checked={sources !== undefined || selected.includes(action)}
                        disabled={sources !== undefined || !canToggle(entry, action)}
                        onChange={(event) => toggle(entry, action, event.target.checked)}
                      />
                      <span className="min-w-0 wrap-anywhere">
                        {t(`action.${action}`)}
                        {sources && <span className="block text-hint">{sources.join(", ")}</span>}
                      </span>
                    </label>
                  );
                })}
              </div>
            </fieldset>
          ))}
        </section>
      ))}
    </div>
  );
}
