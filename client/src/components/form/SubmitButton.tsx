import type { ReactNode } from "react";
import { BUTTON_STYLE } from "../ui/buttonStyles";

export function SubmitButton({ isPending, children }: { isPending: boolean; children: ReactNode }) {
  return (
    <button type="submit" disabled={isPending} aria-busy={isPending} className={`${BUTTON_STYLE.primary} mt-5 w-full gap-2`}>
      {isPending && (
        <span
          aria-hidden="true"
          className="size-4 animate-spin rounded-full border-2 border-white border-t-transparent motion-reduce:animate-none"
        />
      )}
      {children}
    </button>
  );
}
