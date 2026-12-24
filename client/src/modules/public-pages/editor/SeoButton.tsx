import { useState } from "react";
import { useFormContext, type FieldValues } from "react-hook-form";
import { useTranslation } from "react-i18next";
import type { PageDefaults } from "@shared/pages/pageTitle";
import type { PageSeo } from "@shared/validation/pageSeo.schema";
import { BUTTON_STYLE } from "../../../components/ui/buttonStyles";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { SeoDialog } from "./SeoDialog";

interface SeoButtonProps<TContent extends FieldValues & { seo: PageSeo }> {
  /** Naslov i opis koji važe dok se ovdje ne upišu drugi; računaju se iz sadržaja u formi kad se prozor otvori. */
  getDefaults: (content: TContent) => PageDefaults;
}

/** Dugme uz „Sačuvaj“ dok uređivanje traje. Stoji unutar `FormProvider` stranice i mijenja samo njeno polje `seo`. */
export function SeoButton<TContent extends FieldValues & { seo: PageSeo }>({ getDefaults }: SeoButtonProps<TContent>) {
  const { t } = useTranslation(I18N_NAMESPACE.PUBLIC_PAGES);
  // Ista forma, dva pogleda: cijeli sadržaj stranice za zadane vrijednosti i polje `seo` koje se ovdje mijenja.
  const { getValues: getContent } = useFormContext<TContent>();
  const { getValues, setValue } = useFormContext<{ seo: PageSeo }>();
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <button type="button" onClick={() => setIsOpen(true)} className={BUTTON_STYLE.secondary}>
        {t("seo.title")}
      </button>
      {isOpen && (
        <SeoDialog
          seo={getValues("seo")}
          defaults={getDefaults(getContent())}
          onApply={(seo) => {
            setValue("seo", seo, { shouldDirty: true });
            setIsOpen(false);
          }}
          onClose={() => setIsOpen(false)}
        />
      )}
    </>
  );
}
