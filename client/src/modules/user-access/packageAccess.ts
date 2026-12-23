import type { ActionKey } from "@shared/access/catalog";
import type { PackageOption, UserAccessDetails } from "@shared/api/accessContract";
import { SYSTEM_PACKAGE } from "@shared/constants/package.const";

export type AssignedPackage = UserAccessDetails["packages"][number];

/** Paket koji imaju svi; ne dodjeljuje se i ne oduzima. */
export const isForEveryone = ({ systemKey }: PackageOption) => systemKey === SYSTEM_PACKAGE.USER_ZONE;

/** Akcija → nazivi paketa iz kojih dolazi. */
export function actionSources(packages: readonly AssignedPackage[]): Map<ActionKey, string[]> {
  const sources = new Map<ActionKey, string[]>();
  for (const { name, actions } of packages) {
    for (const action of actions) sources.set(action, [...(sources.get(action) ?? []), name]);
  }
  return sources;
}
