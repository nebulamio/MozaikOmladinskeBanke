import { sql, type SQL, type AnyColumn } from "drizzle-orm";

/**
 * DDL (CHECK) ne može imati parametre, pa se vrijednosti iz konstanti upisuju kao SQL literali.
 * Izvor su samo konstante iz `shared/`, nikad unos korisnika.
 */
function quoteLiteral(value: string): string {
  return `'${value.replaceAll("'", "''")}'`;
}

function textArrayLiteral(values: readonly string[]): SQL {
  return sql.raw(`ARRAY[${values.map(quoteLiteral).join(", ")}]::text[]`);
}

export function textLiteral(value: string): SQL {
  return sql.raw(quoteLiteral(value));
}

/** Kolona smije imati samo vrijednosti iz konstante. */
export function isOneOf(column: AnyColumn, values: readonly string[]): SQL {
  return sql`${column} = ANY (${textArrayLiteral(values)})`;
}

/** Svi elementi niza su iz konstante. */
export function allOneOf(column: AnyColumn, values: readonly string[]): SQL {
  return sql`${column} <@ ${textArrayLiteral(values)}`;
}

/** Obavezan tekst: ne smije biti prazan ni samo razmaci (`btrim` skida samo razmak; ostalo čisti zod). */
export function isNotBlank(column: AnyColumn): SQL {
  return sql`btrim(${column}) <> ''`;
}

export function isLowercase(column: AnyColumn): SQL {
  return sql`${column} = lower(${column})`;
}

export function isUppercase(column: AnyColumn): SQL {
  return sql`${column} = upper(${column})`;
}

/** Granice su uključene. */
export function isBetween(column: AnyColumn, min: number, max: number): SQL {
  return sql`${column} BETWEEN ${sql.raw(String(min))} AND ${sql.raw(String(max))}`;
}

/** Tekst bez razlike u velikim slovima i kvačicama, za jedinstvene indekse i pretragu (`unaccent` u indeksu nije dozvoljen). */
export function foldedText(text: AnyColumn | SQL): SQL {
  return sql`translate(lower(${text}), 'čćšžđ', 'ccszd')`;
}

/**
 * Postgres regex (ARE) razumije isti zapis kao JS samo za jednostavne obrasce (`^`, `$`, `[..]`, `{m,n}`).
 * Zastavice (`i`, `u`) i `\p{..}` se ne prenose, pa se takav obrazac odbija odmah.
 */
export function matchesPattern(column: AnyColumn, pattern: RegExp): SQL {
  if (pattern.flags !== "") {
    throw new Error(`matchesPattern: regex flags are not supported in SQL CHECK (${pattern.flags})`);
  }
  return sql`${column} ~ ${textLiteral(pattern.source)}`;
}
