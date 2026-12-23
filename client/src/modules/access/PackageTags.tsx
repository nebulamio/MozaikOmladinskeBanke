import type { PackageOption } from "@shared/api/accessContract";
import { Tag } from "../../components/ui/Tag";

export function PackageTags({ packages }: { packages: readonly PackageOption[] }) {
  if (packages.length === 0) return <span aria-hidden="true">–</span>;
  return (
    <ul className="flex flex-wrap gap-1">
      {packages.map(({ id, name }) => (
        <li key={id} className="min-w-0">
          <Tag tone="info">{name}</Tag>
        </li>
      ))}
    </ul>
  );
}
