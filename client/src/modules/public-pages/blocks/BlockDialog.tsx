import { useWatch } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { z } from "zod";
import { pageBlockSchema, type PageBlock } from "@shared/validation/pageBlock.schema";
import { SectionTitle } from "../../../components/ui/SectionTitle";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { DraftDialog } from "../editor/DraftDialog";
import { BlockSettings } from "./BlockSettings";
import { BLOCK_VIEW } from "./blockViews";
import { TargetBlocksContext, useTargetBlocks } from "./targetBlocks";

const blockFormSchema = z.object({ block: pageBlockSchema });

interface BlockDialogProps {
  block: PageBlock;
  /** Upisuje blok u stranicu; sama stranica se čuva posebno. */
  onSave: (block: PageBlock) => void;
  onClose: () => void;
}

/** Sadržaj i izgled jednog bloka. */
export function BlockDialog({ block, onSave, onClose }: BlockDialogProps) {
  const { t } = useTranslation(I18N_NAMESPACE.PUBLIC_PAGES);
  // Ovdje, a ne u `BlockFields`: treba forma stranice, a ne forma bloka.
  const getTargets = useTargetBlocks(block);
  return (
    <DraftDialog
      title={t("zone.editTitle", { block: t(`block.${block.type}.name`) })}
      schema={blockFormSchema}
      defaultValues={{ block }}
      leaveText={t("zone.leaveText")}
      onApply={(values) => onSave(values.block)}
      onClose={onClose}
    >
      <BlockFields type={block.type} getTargets={getTargets} />
    </DraftDialog>
  );
}

interface BlockFieldsProps {
  type: PageBlock["type"];
  getTargets: ReturnType<typeof useTargetBlocks>;
}

function BlockFields({ type, getTargets }: BlockFieldsProps) {
  const { t } = useTranslation(I18N_NAMESPACE.PUBLIC_PAGES);
  // Forma kreće od cijelog bloka, pa nijedno polje ne nedostaje; ulazni tip sheme to ne zna.
  const draft = useWatch({ name: "block" }) as PageBlock;
  const View = BLOCK_VIEW[type];
  return (
    <TargetBlocksContext.Provider value={getTargets(draft)}>
      <View name="block.data" isContained />
      <section className="mt-6">
        <SectionTitle>{t("zone.settings")}</SectionTitle>
        <BlockSettings name="block" type={type} />
      </section>
    </TargetBlocksContext.Provider>
  );
}
