import { flushSync } from "react-dom";

/** Animates `update` with the View Transitions API; runs it directly where that API is missing. */
export function withViewTransition(update: () => void): void {
  const apply = () => flushSync(update);
  if (typeof document.startViewTransition === "function") document.startViewTransition(apply);
  else apply();
}
