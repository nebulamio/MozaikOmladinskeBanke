import { Link } from "wouter";
import type { IconComponent } from "../../components/ui/icons";
import { Popover } from "../../components/ui/Popover";

interface InboxPopoverProps {
  title: string;
  icon: IconComponent;
  emptyText: string;
  /** Stranica sa svim stavkama. */
  allLabel: string;
  allPath: string;
}

/** Zvono ili poruke. Privremeno bez sadržaja, dok ne dođe njihov modul. */
export function InboxPopover({ title, icon: Icon, emptyText, allLabel, allPath }: InboxPopoverProps) {
  return (
    <Popover
      label={title}
      buttonClassName="grid size-touch place-items-center rounded-panel bg-soft text-brand transition-colors hover:bg-divider hover:text-brand-strong aria-expanded:bg-navy aria-expanded:text-on-brand"
      trigger={<Icon className="size-5 stroke-[2.2]" />}
    >
      {(close) => (
        <>
          <p className="border-b border-soft px-4 py-3 font-semibold">{title}</p>
          <p className="px-4 py-6 text-center text-muted">{emptyText}</p>
          <Link
            href={allPath}
            onClick={close}
            className="flex min-h-touch items-center justify-center border-t border-soft font-semibold text-brand-strong hover:bg-row"
          >
            {allLabel}
          </Link>
        </>
      )}
    </Popover>
  );
}
