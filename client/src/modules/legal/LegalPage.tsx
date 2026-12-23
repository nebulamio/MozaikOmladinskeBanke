import { useTranslation } from "react-i18next";
import { PageCard } from "../../components/ui/PageCard";
import { LEGAL_BLOCK, type LegalBlock, type LegalText } from "../../i18n/legalDocument";
import { I18N_NAMESPACE } from "../../i18n/namespaces";

function Text({ label, text, link }: LegalText) {
  return (
    <>
      {label && <strong>{label} </strong>}
      {text}
      {link && (
        <>
          {" "}
          <a href={link.href} className="font-semibold text-brand-strong underline">
            {link.text}
          </a>
        </>
      )}
    </>
  );
}

function Block({ block }: { block: LegalBlock }) {
  switch (block.kind) {
    case LEGAL_BLOCK.SUBHEADING:
      return <h3 className="pt-1 font-semibold">{block.text}</h3>;
    case LEGAL_BLOCK.PARAGRAPH:
      return (
        <p>
          <Text {...block.content} />
        </p>
      );
    case LEGAL_BLOCK.LIST:
      return (
        <ul className="list-disc space-y-1 pl-5">
          {block.items.map((item, index) => (
            <li key={index}>
              <Text {...item} />
            </li>
          ))}
        </ul>
      );
    default:
      return block satisfies never;
  }
}

/** Pravna stranica; koji dokument se prikazuje bira ruta. */
export function LegalPage({ document }: { document: "termsOfUse" | "privacyPolicy" }) {
  const { t } = useTranslation(I18N_NAMESPACE.LEGAL);
  const { title, effectiveDate, sections, closing } = t(document, { returnObjects: true });

  return (
    <PageCard title={title} width="page">
      <div className="space-y-6 leading-relaxed wrap-break-word">
        <p className="text-muted">{effectiveDate}</p>
        {sections.map(({ heading, blocks }) => (
          <section key={heading} className="space-y-2.5">
            <h2 className="font-heading text-lg font-bold">{heading}</h2>
            {blocks.map((block, index) => (
              <Block key={index} block={block} />
            ))}
          </section>
        ))}
        {closing && <p className="text-center text-muted">{closing}</p>}
      </div>
    </PageCard>
  );
}
