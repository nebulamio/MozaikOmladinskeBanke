import { useEffect } from "react";

/** Naslov u kartici browsera prati ekran koji je otvoren. */
export function useDocumentTitle(title: string): void {
  useEffect(() => {
    document.title = title;
  }, [title]);
}
