import { createContext, useContext, useMemo, type ReactNode } from "react";
import { get, useWatch } from "react-hook-form";

interface PageContentState {
  isEditing: boolean;
  /** Vrijednost po putanji, npr. `hero.title`: u pregledu iz sačuvanog sadržaja, u uređivanju iz forme. */
  useValue: (name: string) => unknown;
}

const PageContentContext = createContext<PageContentState | null>(null);

const EDITING: PageContentState = { isEditing: true, useValue: (name) => useWatch({ name }) };

/** Stoji unutar `FormProvider`. */
export function PageEditProvider({ children }: { children: ReactNode }) {
  return <PageContentContext.Provider value={EDITING}>{children}</PageContentContext.Provider>;
}

export function PageViewProvider({ content, children }: { content: object; children: ReactNode }) {
  const state = useMemo<PageContentState>(
    () => ({ isEditing: false, useValue: (name) => get(content, name) }),
    [content],
  );
  return <PageContentContext.Provider value={state}>{children}</PageContentContext.Provider>;
}

function usePageContentState(): PageContentState {
  const state = useContext(PageContentContext);
  if (!state) throw new Error("Page content must be rendered inside a page content provider");
  return state;
}

export function useIsEditing(): boolean {
  return usePageContentState().isEditing;
}

/** Tip određuje mjesto poziva; oblik je već provjerila shema stranice pri čitanju i čuvanju. */
export function usePageValue<TValue>(name: string): TValue {
  return usePageContentState().useValue(name) as TValue;
}
