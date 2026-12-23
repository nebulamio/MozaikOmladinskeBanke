import { useTranslation } from "react-i18next";
import type { PackageOption } from "@shared/api/accessContract";
import { Tag } from "../../components/ui/Tag";

export function PackageTags({ packages }: { packages: readonly PackageOption[] }) {
  const { t } = useTranslation();
  if (packages.length === 0) return <span className="text-muted">{t("list.none")}</span>;
  return (
    <ul className="flex flex-wrap gap-1">
      {packages.map(({ id, name }) => (
        <li key={id} className="min-w-0">
          <Tag tone="success">{name}</Tag>
        </li>
      ))}
    </ul>
  );
}
