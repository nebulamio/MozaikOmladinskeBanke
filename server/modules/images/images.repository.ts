import { inArray } from "drizzle-orm";
import { images } from "@shared/schema/index";
import type { DbExecutor } from "../../db/client";

export async function insertImage(executor: DbExecutor, id: string, actorId: number): Promise<void> {
  await executor.insert(images).values({ id, createdBy: actorId });
}

export async function countImages(executor: DbExecutor, ids: readonly string[]): Promise<number> {
  return ids.length === 0 ? 0 : executor.$count(images, inArray(images.id, [...ids]));
}
