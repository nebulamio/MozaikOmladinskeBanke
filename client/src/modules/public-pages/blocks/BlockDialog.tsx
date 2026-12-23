import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useIsMutating } from "@tanstack/react-query";
import { FormProvider, useWatch } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { z } from "zod";
import { pageBlockSchema, type PageBlock } from "@shared/validation/pageBlock.schema";
import { queryKeys } from "../../../api/queryKeys";
import { useApiForm } from "../../../components/form/useApiForm";
import { Alert } from "../../../components/ui/Alert";
import { BUTTON_STYLE } from "../../../components/ui/buttonStyles";
import { ConfirmDialog } from "../../../components/ui/ConfirmDialog";
import { Dialog } from "../../../components/ui/Dialog";
import { SectionTitle } from "../../../components/ui/SectionTitle";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { PageEditProvider } from "../editor/PageContentContext";
import { useUnsavedChanges } from "../editor/useUnsavedChanges";
import { BlockSettings } from "./BlockSettings";
import { BLOCK_VIEW } from "./blockViews";
import { TargetBlocksContext, useTargetBlocks } from "./targetBlocks";

const blockFormSchema = z.object({ block: pageBlockSchema });
const FIRST_FIELD = "textarea, input:not([type=file], [type=checkbox])";

interface BlockDialogProps {
  block: PageBlock;
  /** Upisuje blok u stranicu; sama stranica se čuva posebno. */
  onSave: (block: PageBlock) => void;
  onClose: () => void;
}

/** Sadržaj i izgled jednog bloka. Dok se ne potvrdi, stranica se ne mijenja. */
export function BlockDialog({ block, onSave, onClose }: BlockDialogProps) {
  const { t } = useTranslation(I18N_NAMESPACE.PUBLIC_PAGES);
  const { t: tCommon } = useTranslation();
  const formId = useId();
  const content = useRef<HTMLDivElement>(null);
  const [isLeaving, setIsLeaving] = useState(false);
  const getTargets = useTargetBlocks(block);
  const { form, submit, alertMessage } = useApiForm({
    schema: blockFormSchema,
    defaultValues: { block },
    onSubmit: async (values) => onSave(values.block),
  });
  const { isDirty } = form.formState;
  // Slika koja se još šalje ne bi ušla u blok.
  const isUploading = useIsMutating({ mutationKey: queryKeys.publicPages.uploadImage }) > 0;
  // Forma kreće od cijelog bloka, pa nijedno polje ne nedostaje; ulazni tip sheme to ne zna.
  const draft = useWatch({ control: form.control, name: "block" }) as PageBlock;
  const View = BLOCK_VIEW[block.type];
  useUnsavedChanges(isDirty, () => setIsLeaving(true));

  useEffect(() => {
    content.current?.querySelector<HTMLElement>(FIRST_FIELD)?.focus();
  }, []);

  // U `body`, jer je blok forma za sebe, a forma ne smije stajati u formi stranice.
  return createPortal(
    <Dialog
      title={t("zone.editTitle", { block: t(`block.${block.type}.name`) })}
      layout="panel"
      onClose={() => (isDirty ? setIsLeaving(true) : onClose())}
      footer={
        <>
          <button
            type="button"
            onClick={() => (isDirty ? setIsLeaving(true) : onClose())}
            className={BUTTON_STYLE.secondary}
          >
            {tCommon("dialog.cancel")}
          </button>
          <button type="submit" form={formId} aria-disabled={isUploading} aria-busy={isUploading} className={BUTTON_STYLE.primary}>
            {t("zone.apply")}
          </button>
        </>
      }
    >
      <TargetBlocksContext.Provider value={getTargets(draft)}>
        <FormProvider {...form}>
          <form
            id={formId}
            noValidate
            onSubmit={(event) => {
              // React događaj ide i kroz portal, pa bi sačuvao cijelu stranicu.
              event.stopPropagation();
              if (isUploading) return event.preventDefault();
              void submit(event);
            }}
          >
            <Alert tone="error">{alertMessage}</Alert>
            <PageEditProvider>
              <div ref={content}>
                <View name="block.data" isContained />
              </div>
              <section className="mt-6">
                <SectionTitle>{t("zone.settings")}</SectionTitle>
                <BlockSettings name="block" type={block.type} />
              </section>
            </PageEditProvider>
          </form>
        </FormProvider>
      </TargetBlocksContext.Provider>
      {isLeaving && (
        <ConfirmDialog
          title={t("editor.leaveTitle")}
          text={t("zone.leaveText")}
          confirmLabel={t("editor.leaveConfirm")}
          isDangerous
          onConfirm={async () => undefined}
          onDone={onClose}
          onClose={() => setIsLeaving(false)}
        />
      )}
    </Dialog>,
    document.body,
  );
}
