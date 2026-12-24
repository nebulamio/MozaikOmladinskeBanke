import { useState } from "react";
import { useFormContext } from "react-hook-form";
import { useTranslation } from "react-i18next";
import type { PublicPageKey } from "@shared/constants/publicPage.const";
import { getPageDefaults } from "@shared/pages/pageTitle";
import type { PageContent } from "@shared/validation/pageContent.schema";
import { BUTTON_STYLE } from "../../../components/ui/buttonStyles";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { SeoDialog } from "./SeoDialog";

/** Dugme uz „Sačuvaj“ dok uređivanje traje. Stoji unutar `FormProvider` stranice i mijenja samo njeno polje `seo`. */
export function SeoButton({ pageKey }: { pageKey: PublicPageKey }) {
  const { t } = useTranslation(I18N_NAMESPACE.PUBLIC_PAGES);
  const { getValues, setValue } = useFormContext<PageContent>();
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <button type="button" onClick={() => setIsOpen(true)} className={BUTTON_STYLE.secondary}>
        {t("seo.title")}
      </button>
      {isOpen && (
        <SeoDialog
          seo={getValues("seo")}
          defaults={getPageDefaults(getValues(), t(`page.${pageKey}`))}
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
