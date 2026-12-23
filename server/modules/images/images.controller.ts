import express, { type Request, type Response } from "express";
import { z } from "zod";
import type { UploadedImage } from "@shared/api/imageContract";
import { IMAGE_MAX_BYTES, IMAGE_UPLOAD_TYPES } from "@shared/constants/image.const";
import { HTTP_STATUS } from "../../errors/httpStatus.const";
import { parseInput } from "../../http/parseInput";
import type { AuthenticatedSession } from "../auth/session.service";
import { imageNotSupported, imageTooLarge } from "./imageErrors";
import { STORED_IMAGE_TYPE } from "./imageProcessing";
import { readImage, uploadImage } from "./images.service";

const imageParamsSchema = z.object({ id: z.uuid() });
/** Sadržaj jednog id-ja se nikad ne mijenja, pa ga browser čuva godinu dana. */
const IMAGE_CACHE_CONTROL = "public, max-age=31536000, immutable";
const readBody = express.raw({ type: [...IMAGE_UPLOAD_TYPES], limit: IMAGE_MAX_BYTES });

/** Tijelo se čita tek ovdje, pa neprijavljena osoba ne može slati velike fajlove. */
async function readImageBody(req: Request, res: Response): Promise<Buffer> {
  await new Promise<void>((resolve, reject) => {
    readBody(req, res, (error?: unknown) => {
      if (error === undefined) return resolve();
      const isTooLarge = error instanceof Error && "status" in error && error.status === HTTP_STATUS.PAYLOAD_TOO_LARGE;
      reject(isTooLarge ? imageTooLarge() : error);
    });
  });
  const body: unknown = req.body;
  if (!Buffer.isBuffer(body)) throw imageNotSupported();
  return body;
}

export async function handleUpload(req: Request, res: Response, { user }: AuthenticatedSession): Promise<void> {
  const body: UploadedImage = await uploadImage(user.id, await readImageBody(req, res));
  res.status(HTTP_STATUS.CREATED).json(body);
}

export async function handleFile(req: Request, res: Response): Promise<void> {
  const content = await readImage(parseInput(imageParamsSchema, req.params).id);
  res.set("Cache-Control", IMAGE_CACHE_CONTROL).type(STORED_IMAGE_TYPE).send(content);
}
