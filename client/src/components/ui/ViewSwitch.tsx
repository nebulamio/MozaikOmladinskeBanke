import { PILL_STYLE } from "./buttonStyles";

interface ViewSwitchProps<TView extends string> {
  /** Naziv grupe za čitač ekrana. */
  label: string;
  views: readonly { value: TView; label: string }[];
  value: TView;
  onChange: (view: TView) => void;
}

/** Izbor jedne od nekoliko lista na istom ekranu. */
export function ViewSwitch<TView extends string>({ label, views, value, onChange }: ViewSwitchProps<TView>) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-2 border-b border-divider p-3.5">
      {views.map((view) => (
        <button
          key={view.value}
          type="button"
          aria-pressed={view.value === value}
          onClick={() => onChange(view.value)}
          className={PILL_STYLE}
        >
          {view.label}
        </button>
      ))}
    </div>
  );
}
