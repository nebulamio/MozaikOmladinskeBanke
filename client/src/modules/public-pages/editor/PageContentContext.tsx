import { createContext, useContext } from "react";
import type { FieldValues } from "react-hook-form";

interface PageContentState {
  /** Sačuvan sadržaj; u uređivanju tekst drži forma. */
  content: FieldValues;
  isEditing: boolean;
}

const PageContentContext = createContext<PageContentState | null>(null);

export const PageContentProvider = PageContentContext.Provider;

export function usePageContentState(): PageContentState {
  const state = useContext(PageContentContext);
  if (!state) throw new Error("Editable elements must be rendered inside PageContentProvider");
  return state;
}
