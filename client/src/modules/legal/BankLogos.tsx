import { ContentLink } from "../public-pages/content/ContentLink";
import { BANK_LOGOS } from "./bankLogos.const";

/** Fiksni dio stranice „Sigurnost plaćanja“; ne uređuje se. */
export function BankLogos() {
  return (
    <ul className="my-6 flex flex-wrap items-center justify-center gap-4">
      {BANK_LOGOS.map(({ name, image, link, width, height }) => (
        <li key={name}>
          <ContentLink
            link={link}
            className="block rounded border border-divider bg-white p-1 transition-opacity hover:opacity-80"
          >
            <img src={image} alt={name} width={width} height={height} className="object-contain" style={{ width, height }} />
          </ContentLink>
        </li>
      ))}
    </ul>
  );
}
