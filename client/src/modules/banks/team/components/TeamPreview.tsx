import { useTranslation } from "react-i18next";
import type { BankListItem } from "@shared/api/bankContract";
import { Avatar } from "../../../../components/ui/Avatar";
import { I18N_NAMESPACE } from "../../../../i18n/namespaces";

const MAX_AVATARS = 4;

interface TeamPreviewProps {
  bank: BankListItem;
  year: number;
  onOpen: () => void;
}

/** Inicijali tima u listi banaka; otvara karticu Tim. */
export function TeamPreview({ bank, year, onOpen }: TeamPreviewProps) {
  const { t } = useTranslation(I18N_NAMESPACE.BANKS);
  const { t: tCommon } = useTranslation();
  const count = bank.team.length;
  if (count === 0) return <span className="text-muted">{tCommon("list.none")}</span>;
  return (
    <button
      type="button"
      onClick={onOpen}
      aria-label={t("team.open", { name: t("name", { place: bank.place }), year, count })}
      className="inline-flex min-h-touch items-center gap-2 rounded-field px-1 hover:bg-soft"
    >
      <span className="flex gap-1">
        {bank.team.slice(0, MAX_AVATARS).map((member) => (
          <Avatar key={member.id} firstName={member.firstName} lastName={member.lastName} size="small" />
        ))}
      </span>
      <span className="font-semibold tabular-nums">{count}</span>
    </button>
  );
}
