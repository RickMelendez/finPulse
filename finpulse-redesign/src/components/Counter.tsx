import { useEffect, useRef, useState } from "react";
import { MOTION } from "../config";
import { prefersReducedMotion } from "../lib/motion";

type CounterProps = {
  value: number;
  duration?: number;
  format: (value: number) => string;
};

const easeOutQuart = (progress: number) => 1 - Math.pow(1 - progress, 4);

// Count-up number (eased), inspired by 21st "Number Ticker" previews; hand-built.
export function Counter({ value, duration = MOTION.counterMs, format }: CounterProps) {
  const [displayed, setDisplayed] = useState(0);
  // Where the next count starts: the number on screen now, even if the last count was cut short.
  const shown = useRef(0);

  useEffect(() => {
    const show = (next: number) => {
      shown.current = next;
      setDisplayed(next);
    };
    if (prefersReducedMotion()) {
      show(value);
      return;
    }
    const startedAt = performance.now();
    const from = shown.current;
    let frame = 0;
    // Read the clock ourselves: the rAF timestamp is the frame start and can predate startedAt,
    // which made the first frame's progress slightly negative.
    const tick = () => {
      const progress = Math.min(1, Math.max(0, (performance.now() - startedAt) / duration));
      show(from + (value - from) * easeOutQuart(progress));
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value, duration]);

  return <span className="tracking-[-0.03em]">{format(displayed)}</span>;
}
