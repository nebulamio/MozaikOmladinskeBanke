/** Rad sa `style` atributom kao tekstom: `element.style` bi boje i razmake prepisao na svoj način. */
type Declaration = readonly [property: string, value: string];

function parse(style: string | null): Declaration[] {
  return (style ?? "").split(";").flatMap((part): Declaration[] => {
    const colon = part.indexOf(":");
    return colon < 0 ? [] : [[part.slice(0, colon).trim().toLowerCase(), part.slice(colon + 1).trim()]];
  });
}

export function readProperty(style: string | null, property: string): string | null {
  return parse(style).filter(([name]) => name === property).at(-1)?.[1] ?? null;
}

/** Bez navedenih osobina; kad nijedne nema, tekst ostaje znak po znak isti. */
export function withoutProperties(style: string | null, properties: readonly string[]): string | null {
  const declarations = parse(style);
  const kept = declarations.filter(([name]) => !properties.includes(name));
  if (kept.length === declarations.length) return style || null;
  return joinStyle(kept);
}

export function joinStyle(declarations: readonly Declaration[]): string | null {
  return declarations.map(([name, value]) => `${name}: ${value}`).join("; ") || null;
}
