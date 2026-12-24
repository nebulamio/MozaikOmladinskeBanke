import type { z } from "zod";
import type { FieldErrors } from "@shared/api/apiContract";
import { ErrorKey, isErrorKey } from "@shared/constants/errorKeys.const";
import { AppError } from "../errors/AppError";
import { HTTP_STATUS } from "../errors/httpStatus.const";

/** Parsira ulaz shemom iz `shared/`; greška nosi prvi ErrorKey za svako polje. */
export function parseInput<T extends z.ZodType>(schema: T, input: unknown): z.infer<T> {
  const parsed = schema.safeParse(input ?? {});
  if (parsed.success) return parsed.data;

  const fields: FieldErrors = {};
  for (const issue of parsed.error.issues) {
    const field = String(issue.path[0] ?? "");
    if (field !== "" && !(field in fields) && isErrorKey(issue.message)) fields[field] = issue.message;
  }
  throw new AppError("Validation failed", HTTP_STATUS.BAD_REQUEST, ErrorKey.COMMON.VALIDATION_FAILED, fields);
}
