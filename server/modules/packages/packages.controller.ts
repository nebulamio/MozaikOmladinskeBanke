import type { Request, Response } from "express";
import type { CreatedPackage, PackageDetails, PackageListItem } from "@shared/api/accessContract";
import type { ListResponse } from "@shared/api/listContract";
import { packageListQuerySchema, packageSchema } from "@shared/validation/access.schema";
import { idParamsSchema } from "@shared/validation/list.schema";
import { HTTP_STATUS } from "../../errors/httpStatus.const";
import { parseInput } from "../../http/parseInput";
import type { AuthenticatedSession } from "../auth/session.service";
import { createPackage, deletePackage, getPackage, listPackages, updatePackage } from "./packages.service";

export async function handleList(req: Request, res: Response, { user }: AuthenticatedSession): Promise<void> {
  const body: ListResponse<PackageListItem> = await listPackages(user.id, parseInput(packageListQuerySchema, req.query));
  res.json(body);
}

export async function handleDetails(req: Request, res: Response, { user }: AuthenticatedSession): Promise<void> {
  const body: PackageDetails = await getPackage(user.id, parseInput(idParamsSchema, req.params).id);
  res.json(body);
}

export async function handleCreate(req: Request, res: Response, { user }: AuthenticatedSession): Promise<void> {
  const body: CreatedPackage = await createPackage(user.id, parseInput(packageSchema, req.body));
  res.status(HTTP_STATUS.CREATED).json(body);
}

export async function handleUpdate(req: Request, res: Response, { user }: AuthenticatedSession): Promise<void> {
  const { id } = parseInput(idParamsSchema, req.params);
  await updatePackage(user.id, id, parseInput(packageSchema, req.body));
  res.status(HTTP_STATUS.NO_CONTENT).end();
}

export async function handleDelete(req: Request, res: Response, { user }: AuthenticatedSession): Promise<void> {
  await deletePackage(user.id, parseInput(idParamsSchema, req.params).id);
  res.status(HTTP_STATUS.NO_CONTENT).end();
}
