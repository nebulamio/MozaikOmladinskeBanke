import { DeleteObjectCommand, GetObjectCommand, NoSuchKey, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { env } from "../config/env";

/** Rok za operaciju sa svim ponovnim pokušajima; kraći od gašenja servera, da se započeti upis stigne završiti. */
const OPERATION_TIMEOUT_MS = 8_000;
/** `socketTimeout` pokriva i prekid usred preuzimanja sadržaja, na koji rok operacije ne utiče. */
const CONNECTION_TIMEOUTS_MS = { connectionTimeout: 3_000, socketTimeout: OPERATION_TIMEOUT_MS } as const;

/** Jedino mjesto koje zna gdje fajlovi stoje: privatni bucket sa S3 pristupom (Neon Object Storage). */
const client = new S3Client({
  region: env.AWS_REGION,
  endpoint: env.AWS_ENDPOINT_URL_S3,
  credentials: { accessKeyId: env.AWS_ACCESS_KEY_ID, secretAccessKey: env.AWS_SECRET_ACCESS_KEY },
  // Neon prima samo adresu s bucketom u putanji, a kontrolni zbir samo kad ga operacija traži.
  forcePathStyle: true,
  requestChecksumCalculation: "WHEN_REQUIRED",
  requestHandler: CONNECTION_TIMEOUTS_MS,
});

const objectAt = (key: string) => ({ Bucket: env.FILE_STORAGE_BUCKET, Key: key });
const withTimeout = () => ({ abortSignal: AbortSignal.timeout(OPERATION_TIMEOUT_MS) });

/** `key` pravi server; nikad ne dolazi iz naziva fajla koji je osoba poslala. */
export async function saveFile(key: string, content: Buffer): Promise<void> {
  await client.send(new PutObjectCommand({ ...objectAt(key), Body: content }), withTimeout());
}

/** `null` ako fajl ne postoji. */
export async function readStoredFile(key: string): Promise<Buffer | null> {
  try {
    const { Body } = await client.send(new GetObjectCommand(objectAt(key)), withTimeout());
    return Body ? Buffer.from(await Body.transformToByteArray()) : null;
  } catch (error) {
    if (error instanceof NoSuchKey) return null;
    throw error;
  }
}

/** Uspijeva i kad fajla nema. */
export async function deleteStoredFile(key: string): Promise<void> {
  await client.send(new DeleteObjectCommand(objectAt(key)), withTimeout());
}
