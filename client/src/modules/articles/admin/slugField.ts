import { slugFromTitle } from "@shared/text/slug";
import type { SlugForm } from "../../../components/form/useFollowingSlug";

/** Kad osoba završi unos adrese, razmaci, kvačice i velika slova se sami pretvaraju, kao u starom sistemu. */
export function tidySlug(form: SlugForm, typed: string): void {
  const slug = slugFromTitle(typed);
  if (slug !== typed) form.setValue("slug", slug, { shouldValidate: form.formState.isSubmitted });
}
