import { createContext, useContext, useMemo, type ReactNode } from "react";
import { get, useWatch } from "react-hook-form";

interface PageContentState {
  isEditing: boolean;
  /** Prikaz bloka usred uređivanja: linkovi ne vode nikuda, a video se ne pušta sam. */
  isPreview: boolean;
  /** Vrijednost po putanji, npr. `hero.title`: u pregledu iz sačuvanog sadržaja, u uređivanju iz forme. */
  useValue: (name: string) => unknown;
}

const PageContentContext = createContext<PageContentState | null>(null);

const EDITING: PageContentState = { isEditing: true, isPreview: false, useValue: (name) => useWatch({ name }) };

/** Stoji unutar `FormProvider`. */
export function PageEditProvider({ children }: { children: ReactNode }) {
  return <PageContentContext.Provider value={EDITING}>{children}</PageContentContext.Provider>;
}

interface PageViewProviderProps {
  content: object;
  isPreview?: boolean;
  children: ReactNode;
}

export function PageViewProvider({ content, isPreview = false, children }: PageViewProviderProps) {
  const state = useMemo<PageContentState>(
    () => ({ isEditing: false, isPreview, useValue: (name) => get(content, name) }),
    [content, isPreview],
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

export function useIsPreview(): boolean {
  return usePageContentState().isPreview;
}

/** Tip određuje mjesto poziva; oblik je već provjerila shema stranice pri čitanju i čuvanju. */
export function usePageValue<TValue>(name: string): TValue {
  return usePageContentState().useValue(name) as TValue;
}
