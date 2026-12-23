import { useTranslation } from "react-i18next";
import type { UserListItem } from "@shared/api/accessContract";
import { Tag } from "../../components/ui/Tag";
import { PackageTags } from "../access/PackageTags";

/** Paketi osobe; system admin ih nema, pa umjesto njih stoji oznaka. */
export function UserAccessTags({ user }: { user: Pick<UserListItem, "isSystemAdmin" | "packages"> }) {
  const { t } = useTranslation();
  if (user.isSystemAdmin) return <Tag tone="neutral">{t("nav.systemAdmin")}</Tag>;
  return <PackageTags packages={user.packages} />;
}
