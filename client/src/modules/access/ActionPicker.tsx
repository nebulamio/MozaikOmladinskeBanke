import { useTranslation } from "react-i18next";
import {
  GRANTABLE_CATALOG,
  actionsOf,
  withViewActions,
  type ActionKey,
  type CatalogModule,
  type CatalogScreen,
} from "@shared/access/catalog";
import { CheckIcon, ChevronIcon } from "../../components/ui/icons";
import { SectionTitle } from "../../components/ui/SectionTitle";
import { I18N_NAMESPACE } from "../../i18n/namespaces";
import { ActionChip, LockTile } from "./ActionChip";

interface ActionPickerProps {
  selected: readonly ActionKey[];
  onChange: (actions: ActionKey[]) => void;
  /** Akcije koje su uključene i ne mogu se isključiti, s nazivima paketa iz kojih dolaze. */
  lockedBy?: ReadonlyMap<ActionKey, readonly string[]>;
  /** Dio kataloga koji se nudi; bez njega sve što se može dodijeliti. */
  catalog?: readonly CatalogModule[];
  /** Poruka kad ponuđeni dio kataloga nema nijedan ekran. */
  emptyText?: string;
}

/** Izbor akcija koje se mogu dodijeliti, po modulu i ekranu. Pregled se uključuje sam uz drugu akciju, a njegovo gašenje gasi cijeli ekran. */
export function ActionPicker(props: ActionPickerProps) {
  const { selected, onChange, lockedBy, catalog = GRANTABLE_CATALOG, emptyText } = props;
  const { t } = useTranslation(I18N_NAMESPACE.ACCESS);

  function toggle({ viewAction, otherActions }: CatalogScreen, action: ActionKey, isOn: boolean): void {
    if (isOn) return onChange(withViewActions([...selected, action]));
    const kept = selected.filter((key) => key !== action);
    // Pregled koji daje paket ovdje se ne vidi kao pojedinačan, pa ne smije ostati upisan bez druge akcije.
    const hasOther = otherActions.some((key) => kept.includes(key));
    const dropsScreen = action === viewAction || (!hasOther && lockedBy?.has(viewAction));
    onChange(dropsScreen ? kept.filter((key) => key !== viewAction && !otherActions.includes(key)) : kept);
  }

  const isActionOn = (action: ActionKey) => selected.includes(action) || lockedBy?.has(action);

  return (
    <section>
      <SectionTitle>{t("picker.title")}</SectionTitle>
      {catalog.length === 0 && <p className="text-muted">{emptyText ?? t("picker.empty")}</p>}
      {catalog.length > 0 && lockedBy && <Legend />}
      <div className="space-y-3">
        {catalog.map(({ module, screens }) => (
          <details key={module} open className="group rounded-panel border border-divider">
            <summary className="flex min-h-touch cursor-pointer list-none items-center gap-3 rounded-panel px-4 font-heading font-bold [&::-webkit-details-marker]:hidden">
              <ChevronIcon className="size-4 transition-transform group-open:rotate-90" />
              <h4>{t(`module.${module}`)}</h4>
              <span className="ml-auto font-sans text-hint font-normal text-muted">
                {t("picker.actionCount", { count: actionsOf(screens).filter(isActionOn).length })}
              </span>
            </summary>
            <div className="space-y-4 border-t border-divider p-4">
              {screens.map((entry) => (
                <fieldset key={entry.screen} className="min-w-0">
                  <legend className="mb-1.5 font-semibold">{t(`screen.${entry.screen}`)}</legend>
                  <div className="flex flex-wrap gap-2">
                    {actionsOf([entry]).map((action) => (
                      <ActionChip
                        key={action}
                        label={t(`action.${action}`)}
                        isOn={selected.includes(action)}
                        packageNames={lockedBy?.get(action)}
                        onToggle={(isOn) => toggle(entry, action, isOn)}
                      />
                    ))}
                  </div>
                </fieldset>
              ))}
            </div>
          </details>
        ))}
      </div>
    </section>
  );
}

/** Šta znače boje; stanje svake akcije čitač ekrana već čita iz njene kvačice. */
function Legend() {
  const { t } = useTranslation(I18N_NAMESPACE.ACCESS);
  return (
    <div aria-hidden="true" className="mb-3 flex flex-wrap gap-x-5 gap-y-1.5 text-hint">
      <span className="flex items-center gap-2">
        <LockTile />
        {t("picker.fromPackage")}
      </span>
      <span className="flex items-center gap-2">
        <span className="grid size-5 place-items-center rounded bg-brand-strong text-on-brand">
          <CheckIcon className="size-4" />
        </span>
        {t("picker.individual")}
      </span>
      <span className="flex items-center gap-2">
        <span className="size-5 rounded border border-field" />
        {t("picker.noAccess")}
      </span>
    </div>
  );
}
