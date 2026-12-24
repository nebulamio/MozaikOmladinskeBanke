/** Prazno polje je razmak, da cifre poslije njega ostanu na svom mjestu; shema takav kod odbija kao nepotpun. */
const EMPTY = " ";

export function toDigits(value: string, length: number): string[] {
  return Array.from({ length }, (_, index) => value[index] ?? EMPTY);
}

/** Kod duži od ovoga dijeli se u grupe, da se na uskom ekranu prelomi u jednake redove. */
const MAX_UNGROUPED_LENGTH = 6;
const GROUP_SIZE = 4;

/** Pozicije cifara po grupama; grupe stoje u jednom redu dok ima mjesta. */
export function groupPositions(length: number): number[][] {
  const positions = Array.from({ length }, (_, position) => position);
  if (length <= MAX_UNGROUPED_LENGTH) return [positions];
  const groupCount = Math.ceil(length / GROUP_SIZE);
  return Array.from({ length: groupCount }, (_, group) =>
    positions.slice(group * GROUP_SIZE, (group + 1) * GROUP_SIZE),
  );
}

export function isFilled(digit: string | undefined): boolean {
  return digit !== undefined && digit !== EMPTY;
}

function toValue(digits: readonly string[]): string {
  return digits.join("").trimEnd();
}

export function clearDigit(value: string, length: number, position: number): string {
  return toValue(toDigits(value, length).map((digit, index) => (index === position ? EMPTY : digit)));
}

export interface CodeEdit {
  value: string;
  /** Polje koje poslije unosa dobija fokus. */
  nextPosition: number;
}

/** Upisuje cifre od date pozicije; cijeli kod (lijepljenje, ponuda s tastature) uvijek ide od početka. */
export function insertDigits(value: string, length: number, position: number, input: string): CodeEdit | null {
  const inserted = input.replace(/\D/g, "").slice(0, length);
  if (inserted === "") return null;
  const start = inserted.length === length ? 0 : position;
  const digits = toDigits(value, length);
  [...inserted].forEach((digit, offset) => {
    if (start + offset < length) digits[start + offset] = digit;
  });
  return { value: toValue(digits), nextPosition: Math.min(start + inserted.length, length - 1) };
}
