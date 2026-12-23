import { Fragment, type ReactNode } from "react";
import type { RichText, RichTextInline, RichTextList, RichTextMark, RichTextNode } from "@shared/validation/richText.schema";
import { useHeadingTag } from "./HeadingLevel";
import { ContentLink } from "./ContentLink";

/** Isti izgled u pregledu i u editoru. */
export const RICH_TEXT_STYLE =
  "space-y-3 text-base wrap-anywhere [&_a]:font-semibold [&_a]:text-brand-strong [&_a]:underline [&_:is(h2,h3,h4,h5)]:font-heading [&_:is(h2,h3,h4,h5)]:text-lg [&_:is(h2,h3,h4,h5)]:font-bold [&_li]:my-1 [&_ol]:list-decimal [&_ol]:pl-6 [&_ul]:list-disc [&_ul]:pl-6";

/** Stablo iz baze postaje React; HTML se nigdje ne ubacuje. */
export function RichTextView({ value, className = "" }: { value: RichText; className?: string }) {
  return (
    <div className={`${RICH_TEXT_STYLE} ${className}`}>
      {value.content.map((node, index) => (
        <Node key={index} node={node} />
      ))}
    </div>
  );
}

function Node({ node }: { node: RichTextNode }) {
  const HeadingTag = useHeadingTag(1);
  switch (node.type) {
    case "paragraph":
      return <p>{node.content?.map(renderInline)}</p>;
    case "heading":
      return <HeadingTag>{node.content?.map(renderInline)}</HeadingTag>;
    case "bulletList":
      return <ul>{renderItems(node)}</ul>;
    case "orderedList":
      return <ol>{renderItems(node)}</ol>;
  }
}

function renderItems({ content }: RichTextList): ReactNode {
  return content.map((item, index) => (
    <li key={index}>
      {item.content.map((node, nodeIndex) => (
        <Node key={nodeIndex} node={node} />
      ))}
    </li>
  ));
}

function renderInline(node: RichTextInline, index: number): ReactNode {
  if (node.type === "hardBreak") return <br key={index} />;
  return <Fragment key={index}>{(node.marks ?? []).reduce(applyMark, node.text as ReactNode)}</Fragment>;
}

function applyMark(text: ReactNode, mark: RichTextMark): ReactNode {
  switch (mark.type) {
    case "bold":
      return <strong>{text}</strong>;
    case "italic":
      return <em>{text}</em>;
    case "underline":
      return <u>{text}</u>;
    case "strike":
      return <s>{text}</s>;
    case "link":
      return <ContentLink link={mark.attrs.href}>{text}</ContentLink>;
  }
}
