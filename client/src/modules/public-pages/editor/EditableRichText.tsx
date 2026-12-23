import { lazy, Suspense } from "react";
import type { RichText } from "@shared/validation/richText.schema";
import { LoadingState } from "../../../components/ui/LoadingState";
import { RichTextView } from "../content/RichTextView";
import { useIsEditing, usePageValue } from "./PageContentContext";

// Editor teksta je velik, a posjetiocu ne treba.
const RichTextEditor = lazy(() => import("./RichTextEditor"));

interface EditableRichTextProps {
  name: string;
  label: string;
  className?: string;
}

export function EditableRichText(props: EditableRichTextProps) {
  return useIsEditing() ? (
    <Suspense fallback={<LoadingState />}>
      <RichTextEditor {...props} />
    </Suspense>
  ) : (
    <RichTextPreview {...props} />
  );
}

function RichTextPreview({ name, className }: EditableRichTextProps) {
  return <RichTextView value={usePageValue<RichText>(name)} className={className} />;
}
