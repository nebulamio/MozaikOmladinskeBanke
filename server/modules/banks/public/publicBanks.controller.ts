import type { Request, Response } from "express";
import type { PublicBankDetails, PublicBankListItem, PublicBankYear } from "@shared/api/bankContract";
import type { ListResponse } from "@shared/api/listContract";
import { publicBankListQuerySchema } from "@shared/validation/bank.schema";
import { publicBankYearParamsSchema } from "@shared/validation/bankYear.schema";
import { slugParamsSchema } from "@shared/validation/slug.schema";
import { parseInput } from "../../../http/parseInput";
import { bankNotFound, bankYearNotFound } from "../banksErrors";
import { getPublicBank, getPublicBankYear, listPublicBanks } from "./publicBanks.service";

export async function handlePublicList(req: Request, res: Response): Promise<void> {
  const body: ListResponse<PublicBankListItem> = await listPublicBanks(parseInput(publicBankListQuerySchema, req.query));
  res.json(body);
}

/** Adresa neispravnog oblika nije ničija banka, pa posjetilac vidi „Stranica ne postoji“. */
export async function handlePublicDetails(req: Request, res: Response): Promise<void> {
  const params = slugParamsSchema.safeParse(req.params);
  if (!params.success) throw bankNotFound();
  const body: PublicBankDetails = await getPublicBank(params.data.slug);
  res.json(body);
}

export async function handlePublicYear(req: Request, res: Response): Promise<void> {
  const params = publicBankYearParamsSchema.safeParse(req.params);
  if (!params.success) throw bankYearNotFound();
  const body: PublicBankYear = await getPublicBankYear(params.data.slug, params.data.year);
  res.json(body);
}
