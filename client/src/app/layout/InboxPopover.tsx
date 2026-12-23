import type { ComponentType } from "react";
import { Link } from "wouter";
import { HeaderPopover } from "./HeaderPopover";

interface InboxPopoverProps {
  title: string;
  icon: ComponentType<{ className?: string }>;
  emptyText: string;
  /** Stranica sa svim stavkama. */
  allLabel: string;
  allPath: string;
}

/** Zvono ili poruke. Privremeno bez sadržaja, dok ne dođe njihov modul. */
export function InboxPopover({ title, icon: Icon, emptyText, allLabel, allPath }: InboxPopoverProps) {
  return (
    <HeaderPopover
      label={title}
      buttonClassName="grid size-touch place-items-center rounded-panel bg-soft transition-colors hover:bg-divider aria-expanded:bg-ink aria-expanded:text-on-brand"
      trigger={<Icon className="size-5" />}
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
    </HeaderPopover>
  );
}
