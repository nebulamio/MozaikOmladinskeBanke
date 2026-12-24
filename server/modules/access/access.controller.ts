import type { Request, Response } from "express";
import type { MyAccess, PackageOption } from "@shared/api/accessContract";
import type { AuthenticatedSession } from "../auth/session.service";
import { getMyAccess, listPackageOptions } from "./access.service";

export async function handleMyAccess(_req: Request, res: Response, { user }: AuthenticatedSession): Promise<void> {
  const body: MyAccess = await getMyAccess(user);
  res.json(body);
}

export async function handlePackageOptions(_req: Request, res: Response): Promise<void> {
  const body: PackageOption[] = await listPackageOptions();
  res.json(body);
}
