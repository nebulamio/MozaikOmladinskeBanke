import { TILE_VALUE_STYLE } from "./callList.const";

interface TileTextProps {
  /** Brojka; bez nje je opis jedini tekst kockice. */
  value?: string;
  label: string;
  valueClassName?: string;
}

/** Brojka i opis ispod nje u jednom toku teksta, s razmakom, da ih čitač ekrana ne spoji u jednu riječ. */
export function TileText({ value, label, valueClassName = TILE_VALUE_STYLE }: TileTextProps) {
  if (!value) return <span className="font-semibold">{label}</span>;
  return (
    <span>
      <b className={`block ${valueClassName}`}>{value}</b> {label}
    </span>
  );
}
