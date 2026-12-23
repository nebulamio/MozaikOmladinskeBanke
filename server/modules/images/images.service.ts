import { randomUUID } from "node:crypto";
import type { UploadedImage } from "@shared/api/imageContract";
import { db } from "../../db/client";
import { HTTP_STATUS } from "../../errors/httpStatus.const";
import { readStoredFile, saveFile } from "../../storage/fileStorage";
import { imageNotFound } from "./imageErrors";
import { processImage } from "./imageProcessing";
import { countImages, insertImage } from "./images.repository";

export async function uploadImage(actorId: number, input: Buffer): Promise<UploadedImage> {
  const { content, width, height } = await processImage(input);
  const id = randomUUID();
  // Fajl prvo: red u bazi nikad ne pokazuje na fajl kojeg nema.
  await saveFile(id, content);
  await insertImage(db, id, actorId);
  return { id, width, height };
}

/** Sadržaj smije pokazivati samo na slike koje postoje. */
export async function requireImages(ids: readonly string[]): Promise<void> {
  if ((await countImages(db, ids)) !== ids.length) throw imageNotFound(HTTP_STATUS.BAD_REQUEST);
}

export async function readImage(id: string): Promise<Buffer> {
  const content = await readStoredFile(id);
  if (!content) throw imageNotFound(HTTP_STATUS.NOT_FOUND);
  return content;
}
