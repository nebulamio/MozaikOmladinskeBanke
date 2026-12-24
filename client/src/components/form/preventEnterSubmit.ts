import type { KeyboardEvent } from "react";

/** Enter u pretrazi ili u polju bloka stranice ne šalje formu u kojoj se polje nalazi. */
export function preventEnterSubmit(event: KeyboardEvent<HTMLInputElement>): void {
  if (event.key === "Enter") event.preventDefault();
}
