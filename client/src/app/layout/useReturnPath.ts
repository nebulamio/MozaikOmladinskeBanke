import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { CLIENT_ROUTE } from "../clientRoutes.const";

/** Zadnja stranica otvorena u prijavljenom dijelu; na nju vodi „Nazad u moj prostor“ s javnih stranica. */
export function useReturnPath(isInMySpace: boolean): string {
  const [location] = useLocation();
  const [returnPath, setReturnPath] = useState<string>(CLIENT_ROUTE.HOME);

  useEffect(() => {
    if (isInMySpace) setReturnPath(location);
  }, [isInMySpace, location]);

  return returnPath;
}
