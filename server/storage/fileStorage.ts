import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { env } from "../config/env";

/** Jedino mjesto koje zna gdje fajlovi stoje; kad se odabere hosting, mijenja se samo ovaj fajl. */
const DIRECTORY = path.resolve(env.FILE_STORAGE_DIR);

/** `key` pravi server; nikad ne dolazi iz naziva fajla koji je osoba poslala. */
export async function saveFile(key: string, content: Buffer): Promise<void> {
  await mkdir(DIRECTORY, { recursive: true });
  await writeFile(path.join(DIRECTORY, key), content, { flag: "wx" });
}

/** `null` ako fajl ne postoji. */
export async function readStoredFile(key: string): Promise<Buffer | null> {
  try {
    return await readFile(path.join(DIRECTORY, key));
  } catch (error) {
    if (error instanceof Error && "code" in error && error.code === "ENOENT") return null;
    throw error;
  }
}

/** Uspijeva i kad fajla nema. */
export async function deleteStoredFile(key: string): Promise<void> {
  await rm(path.join(DIRECTORY, key), { force: true });
}
