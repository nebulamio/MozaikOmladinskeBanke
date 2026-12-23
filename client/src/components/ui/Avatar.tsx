const TONE_STYLES = ["bg-avatar-0", "bg-avatar-1", "bg-avatar-2", "bg-avatar-3"] as const;

/** Ista osoba uvijek dobije istu boju. */
function toneOf(name: string): string {
  const sum = [...name].reduce((total, letter) => total + (letter.codePointAt(0) ?? 0), 0);
  return TONE_STYLES[sum % TONE_STYLES.length] ?? TONE_STYLES[0];
}

interface AvatarProps {
  firstName: string;
  lastName: string;
  /** Prijavljena osoba u headeru: krug u boji aplikacije. */
  isSelf?: boolean;
}

/** Inicijali kao ukras; ime mora stajati pored ili u nazivu dugmeta. */
export function Avatar({ firstName, lastName, isSelf = false }: AvatarProps) {
  const initials = [firstName, lastName].map((name) => [...name][0]?.toUpperCase() ?? "").join("");
  const look = isSelf ? "rounded-full bg-avatar-self" : `rounded-field ${toneOf(`${firstName} ${lastName}`)}`;
  return (
    <span
      aria-hidden="true"
      className={`grid size-control shrink-0 place-items-center font-heading text-hint font-bold text-on-brand ${look}`}
    >
      {initials}
    </span>
  );
}
