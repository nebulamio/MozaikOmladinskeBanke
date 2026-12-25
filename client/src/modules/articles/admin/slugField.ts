import { dashedSlug } from "@shared/text/slug";
import type { SlugForm } from "../../../components/form/useFollowingSlug";

/**
 * Razmaci, kvačice i velika slova u upisanoj adresi se sami pretvaraju, kao u starom sistemu: kad osoba napusti
 * polje i prije slanja, jer Enter šalje formu a da polje nije napušteno.
 */
export function tidySlug(form: SlugForm): void {
  const typed = form.getValues("slug");
  const slug = dashedSlug(typed);
  if (slug !== typed) form.setValue("slug", slug, { shouldValidate: form.formState.isSubmitted });
}
