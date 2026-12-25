import { useRef } from "react";

/** Dio forme koji treba polju adrese. */
export interface SlugForm {
  formState: { isSubmitted: boolean };
  getValues: (name: "slug") => string;
  setValue: (name: "slug", value: string, options: { shouldValidate: boolean }) => void;
}

/**
 * Adresa novog zapisa prati naziv dok je osoba sama ne promijeni; ispražnjena ponovo prati.
 * Ne gleda `isDirty`, jer ga react-hook-form postavi i na adresu koju je upisao kod.
 */
export function useFollowingSlug(form: SlugForm, toSlug: (text: string) => string): (text: string) => void {
  const lastFollowed = useRef("");
  return (text) => {
    const current = form.getValues("slug");
    if (current !== "" && current !== lastFollowed.current) return;
    lastFollowed.current = text.trim() ? toSlug(text) : "";
    form.setValue("slug", lastFollowed.current, { shouldValidate: form.formState.isSubmitted });
  };
}
