import { randomUUID } from "node:crypto";
import type { UploadedImage } from "@shared/api/imageContract";
import { BUILT_IN_IMAGE } from "@shared/constants/image.const";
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

const BUILT_IN_IMAGE_IDS: ReadonlySet<string> = new Set(Object.values(BUILT_IN_IMAGE).map(({ id }) => id));

/** Sadržaj smije pokazivati samo na slike koje postoje. */
export async function requireImages(ids: readonly string[]): Promise<void> {
  const uploadedIds = ids.filter((id) => !BUILT_IN_IMAGE_IDS.has(id));
  if ((await countImages(db, uploadedIds)) !== uploadedIds.length) throw imageNotFound(HTTP_STATUS.BAD_REQUEST);
}

/** Za sliku na koju pokazuje strani ključ: mora biti učitana, ugrađena slika nije u tabeli. */
export async function requireUploadedImage(id: string): Promise<void> {
  if ((await countImages(db, [id])) === 0) throw imageNotFound(HTTP_STATUS.BAD_REQUEST);
}

export async function readImage(id: string): Promise<Buffer> {
  const content = await readStoredFile(id);
  if (!content) throw imageNotFound(HTTP_STATUS.NOT_FOUND);
  return content;
}
