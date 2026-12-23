import { findContentIcon } from "./contentIcons";

/** Ikona iz ponude ili emoji; oboje je ukras. */
export function ContentIconView({ value }: { value: string }) {
  const Icon = findContentIcon(value);
  return Icon ? (
    <Icon aria-hidden="true" className="size-6" />
  ) : (
    <span aria-hidden="true" className="text-xl leading-none">
      {value}
    </span>
  );
}
