import { forwardRef } from "react";
import { useTranslation } from "react-i18next";
import { PageActions } from "../../../app/layout/PageActions";
import { BUTTON_STYLE } from "../../../components/ui/buttonStyles";
import { PencilIcon } from "../../../components/ui/icons";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";

/** Početak uređivanja, dolje desno pored dugmeta za kolačiće. Oko njega se širi narandžasti prsten, da se dugme odmah primijeti. */
export const EditPageButton = forwardRef<HTMLButtonElement, { onClick: () => void }>(function EditPageButton({ onClick }, ref) {
  const { t } = useTranslation(I18N_NAMESPACE.PUBLIC_PAGES);
  return (
    <PageActions>
      <button
        ref={ref}
        type="button"
        onClick={onClick}
        className={`fixed right-18 bottom-[calc(var(--cookie-banner-height,0px)+1rem)] z-5 px-6 py-3 text-base motion-safe:animate-attention ${BUTTON_STYLE.accent}`}
      >
        <PencilIcon />
        {t("editor.edit")}
      </button>
    </PageActions>
  );
});
