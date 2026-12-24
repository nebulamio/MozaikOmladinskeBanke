const SIZE_STYLE = { small: "size-7.5 rounded-chip text-xs", medium: "size-control rounded-field text-hint" } as const;

interface AvatarProps {
  firstName: string;
  lastName: string;
  /** Mali za više osoba u jednom redu. */
  size?: keyof typeof SIZE_STYLE;
  /** Prijavljena osoba: krug u istoj žutoj kao „Šta čeka mene“. */
  isSelf?: boolean;
}

/** Inicijali kao ukras; ime mora stajati pored ili u nazivu dugmeta. */
export function Avatar({ firstName, lastName, size = "medium", isSelf = false }: AvatarProps) {
  const initials = [firstName, lastName].map((name) => [...name][0]?.toUpperCase() ?? "").join("");
  const look = isSelf
    ? "size-control rounded-full bg-accent text-hint text-ink"
    : `bg-initials text-brand-deep ${SIZE_STYLE[size]}`;
  return (
    <span
      aria-hidden="true"
      className={`grid shrink-0 place-items-center font-heading font-bold ${look}`}
    >
      {initials}
    </span>
  );
}
