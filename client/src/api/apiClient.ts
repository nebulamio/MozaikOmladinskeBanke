import type { FieldErrors } from "@shared/api/apiContract";
import { ErrorKey, isErrorKey } from "@shared/constants/errorKeys.const";
import { CSRF_HEADER } from "@shared/constants/session.const";
import { ApiError, NetworkError } from "./apiError";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function parseFields(value: unknown): FieldErrors {
  const fields: FieldErrors = {};
  if (!isRecord(value)) return fields;
  for (const [field, key] of Object.entries(value)) {
    if (typeof key === "string" && isErrorKey(key)) fields[field] = key;
  }
  return fields;
}

/** Odgovor koji nije naš oblik greške (npr. HTML s proxyja) prikazuje se kao opšta greška. */
async function toApiError(response: Response): Promise<ApiError> {
  const body: unknown = await response.json().catch(() => null);
  if (isRecord(body) && typeof body.errorKey === "string" && isErrorKey(body.errorKey)) {
    return new ApiError(body.errorKey, parseFields(body.fields), String(body.error));
  }
  return new ApiError(ErrorKey.COMMON.INTERNAL_SERVER_ERROR, {}, `Unexpected response, status ${response.status}`);
}

async function send(url: string, init: RequestInit): Promise<Response> {
  let response: Response;
  try {
    response = await fetch(url, init);
  } catch (error) {
    throw new NetworkError(error);
  }
  if (!response.ok) throw await toApiError(response);
  return response;
}

function sendPost(url: string, body: unknown): Promise<Response> {
  return send(url, {
    method: "POST",
    headers: { "Content-Type": "application/json", [CSRF_HEADER.name]: CSRF_HEADER.value },
    body: JSON.stringify(body),
  });
}

/** Tip odgovora je ugovor iz `shared/api`; server ga tipizira istim interfejsom. */
export async function apiGet<TResponse>(url: string): Promise<TResponse> {
  const response = await send(url, {});
  return (await response.json()) as TResponse;
}

export async function apiPost<TResponse>(url: string, body: unknown): Promise<TResponse> {
  const response = await sendPost(url, body);
  return (await response.json()) as TResponse;
}

/** Radnja bez sadržaja u odgovoru (204). */
export async function apiPostAction(url: string, body: unknown = {}): Promise<void> {
  await sendPost(url, body);
}
