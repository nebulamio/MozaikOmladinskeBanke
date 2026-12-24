import { useMutation } from "@tanstack/react-query";
import { useWatch } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { SCREEN } from "@shared/access/catalog";
import type { IpBlockListItem } from "@shared/api/securityContract";
import { ErrorKey } from "@shared/constants/errorKeys.const";
import {
  ACCESS_NOTE_MAX_LENGTH,
  IP_BLOCK_DURATION,
  IP_BLOCK_DURATION_KEEP,
} from "@shared/constants/ipAccess.const";
import { coversIp, displayRange } from "@shared/security/ipRange";
import { createIpBlockSchema, updateIpBlockSchema } from "@shared/validation/security.schema";
import type { z } from "zod";
import { Field } from "../../../components/form/Field";
import { FormDialog } from "../../../components/form/FormDialog";
import { SelectInput } from "../../../components/form/SelectInput";
import { TextInput } from "../../../components/form/TextInput";
import { useApiForm } from "../../../components/form/useApiForm";
import { formatDateTime } from "../../../i18n/formatDate";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { useScreenTexts } from "../../access/useScreenTexts";
import { createIpBlock, updateIpBlock } from "../security.api";
import { useOwnLocation } from "../useOwnLocation";
import { IpRangeField } from "./IpRangeField";

/** Nova blokada (uz prijedlog adrese i razloga) ili izmjena postojeće. */
export type BlockTarget = { kind: "create"; range: string; reason: string } | { kind: "edit"; block: IpBlockListItem };

type BlockFormValues = z.input<typeof updateIpBlockSchema>;
type BlockFormOutput = z.output<typeof updateIpBlockSchema>;

const DURATIONS = Object.values(IP_BLOCK_DURATION);
const { BLOCK_OWN_ADDRESS, BLOCK_ALREADY_EXISTS } = ErrorKey.SECURITY;

interface BlockDialogProps {
  target: BlockTarget;
  onSaved: (range: string) => void;
  onClose: () => void;
}

export function BlockDialog({ target, onSaved, onClose }: BlockDialogProps) {
  const { t } = useTranslation(I18N_NAMESPACE.SECURITY);
  const { title: screenTitle } = useScreenTexts(SCREEN.SECURITY_IP_ACCESS);
  const { ip: ownIp } = useOwnLocation();
  const block = target.kind === "edit" ? target.block : null;
  const isEdit = block !== null;
  // „Bez promjene“ postoji samo kod izmjene.
  const schema = (isEdit ? updateIpBlockSchema : updateIpBlockSchema.extend(createIpBlockSchema.shape)).refine(
    ({ range }) => !coversIp(range, ownIp),
    { path: ["range"], error: BLOCK_OWN_ADDRESS },
  );
  const { mutateAsync } = useMutation({
    mutationFn: async (input: BlockFormOutput) => {
      if (block) return updateIpBlock(block.id, input);
      await createIpBlock(createIpBlockSchema.parse(input));
    },
  });
  const { form, submit, errorOf, isPending, alertMessage } = useApiForm<BlockFormValues, BlockFormOutput>({
    schema,
    defaultValues:
      target.kind === "edit"
        ? {
            range: displayRange(target.block.range),
            reason: target.block.reason ?? t("block.autoReason"),
            duration: IP_BLOCK_DURATION_KEEP,
          }
        : { range: target.range, reason: target.reason, duration: IP_BLOCK_DURATION.DAY },
    onSubmit: async (input) => {
      await mutateAsync(input);
      onSaved(displayRange(input.range));
    },
    fieldByErrorKey: { [BLOCK_OWN_ADDRESS]: "range", [BLOCK_ALREADY_EXISTS]: "range" },
  });
  const range = useWatch({ control: form.control, name: "range" });

  const keepLabel = block?.expiresAt
    ? t("block.keepUntil", { date: formatDateTime(block.expiresAt) })
    : t("block.keepPermanent");
  const durationLabel = (duration: (typeof DURATIONS)[number]) => {
    const label = t(`duration.${duration}`);
    return isEdit && duration !== IP_BLOCK_DURATION.PERMANENT ? t("block.fromNow", { duration: label }) : label;
  };

  return (
    <FormDialog
      title={isEdit ? t("block.edit") : t("block.create")}
      eyebrow={screenTitle}
      onSubmit={submit}
      isPending={isPending}
      alertMessage={alertMessage}
      className="grid gap-3.5"
      onClose={onClose}
    >
      <IpRangeField
        registration={form.register("range")}
        value={range}
        error={errorOf("range")}
        note={ownIp ? t("block.ownAddress", { ip: ownIp }) : undefined}
      />
      <Field label={t("field.reason")} error={errorOf("reason")}>
        {(control) => (
          <TextInput
            {...control}
            {...form.register("reason")}
            placeholder={t("block.reasonPlaceholder")}
            maxLength={ACCESS_NOTE_MAX_LENGTH}
          />
        )}
      </Field>
      <Field label={t("field.duration")} error={errorOf("duration")}>
        {(control) => (
          <SelectInput
            {...control}
            {...form.register("duration")}
            aria-label={undefined}
            placeholder={t("block.chooseDuration")}
            options={[
              ...(isEdit ? [{ value: IP_BLOCK_DURATION_KEEP, label: keepLabel }] : []),
              ...DURATIONS.map((duration) => ({ value: duration, label: durationLabel(duration) })),
            ]}
          />
        )}
      </Field>
    </FormDialog>
  );
}
