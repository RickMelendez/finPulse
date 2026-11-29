import { useEffect, useState } from "react";
import { parseRoute } from "../routes";
import { withViewTransition } from "../lib/view-transition";
import type { GoTo, Route } from "../types";

export function useHashRoute() {
  const [route, setRoute] = useState<Route>(() => parseRoute());

  const go: GoTo = (next) => {
    if (next === route) return;
    withViewTransition(() => {
      setRoute(next);
      history.replaceState(null, "", `#/${next}`);
      window.scrollTo(0, 0);
    });
  };

  useEffect(() => {
    const onHashChange = () => setRoute(parseRoute());
    addEventListener("hashchange", onHashChange);
    return () => removeEventListener("hashchange", onHashChange);
  }, []);

  return { route, go };
}
