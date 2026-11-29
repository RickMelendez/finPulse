"use client";

import * as React from "react";

/** One data point of a period. */
export interface SummitPoint {
  /** Text for this point, shown on the axis and in the tooltip (e.g. "Fri", "Nov 22"). */
  label: string;
  /** The value of this point. */
  value: number;
}

/** One tab of the chart (a week, a month, a year…). */
export interface SummitPeriod {
  /** Unique id of the period, e.g. "week". */
  id: string;
  /** Tab text, e.g. "Week". */
  label: string;
  /** Data points, oldest first. */
  points: SummitPoint[];
  /** Headline number for the period. Defaults to the sum of the points. */
  total?: number;
  /** Change against the previous period, in percent (18.4 means +18.4 %). Hidden when undefined. */
  change?: number;
  /** Text after the change chip, e.g. "vs last week". */
  comparisonLabel?: string;
}

export interface SummitChartProps {
  /** Card title, e.g. "Booking revenue". */
  title: string;
  /** Small line under the title (source, place, account…). */
  description?: string;
  /** The periods the user can switch between (one tab each). At least one. */
  periods: SummitPeriod[];
  /** Period shown first when uncontrolled. Defaults to the first period. */
  defaultPeriodId?: string;
  /** Controlled selected period id. Use with `onPeriodChange`. */
  periodId?: string;
  /** Called with the new period id when the user picks a tab. */
  onPeriodChange?: (id: string) => void;
  /** Locale for numbers and percentages (Intl), e.g. "en-US", "fr-MA", "ar-MA". */
  locale?: string;
  /** Intl.NumberFormat options for values, e.g. `{ style: "currency", currency: "MAD", maximumFractionDigits: 0 }`. */
  formatOptions?: Intl.NumberFormatOptions;
  /** Custom value formatter. Overrides `locale` + `formatOptions` for values. */
  formatValue?: (value: number) => string;
  /** Line, area, comet and peak colour (any CSS colour). */
  accent?: string;
  /** Colour of a positive change chip. */
  positiveColor?: string;
  /** Colour of a negative change chip. */
  negativeColor?: string;
  /** Text on the peak flag, e.g. "Peak" (translate it for other languages). */
  peakLabel?: string;
  /** Accessible name of the chart scrubber. Defaults to "<title> chart". */
  chartLabel?: string;
  /** Height of the plot in pixels. */
  height?: number;
  /** Play the draw-in, count-up and morph animations. `prefers-reduced-motion` always turns them off. */
  animate?: boolean;
  /** In right-to-left pages, run time from right to left (mirrored x axis). */
  mirrorInRtl?: boolean;
  /** Extra classes for the card. */
  className?: string;
}

/* ---------- maths ---------- */

const SAMPLES = 120;
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);

/** Monotone cubic interpolation (Fritsch–Carlson): smooth, never overshoots the data. */
function monotone(ys: number[]) {
  const n = ys.length;
  if (n < 2) return () => ys[0] ?? 0;
  const d = ys.slice(1).map((y, i) => y - ys[i]);
  const m = ys.map((_, i) => (i === 0 ? d[0] : i === n - 1 ? d[n - 2] : d[i - 1] * d[i] <= 0 ? 0 : (d[i - 1] + d[i]) / 2));
  for (let i = 0; i < n - 1; i++) {
    if (d[i] === 0) {
      m[i] = 0;
      m[i + 1] = 0;
      continue;
    }
    const a = m[i] / d[i];
    const b = m[i + 1] / d[i];
    const s = a * a + b * b;
    if (s > 9) {
      const k = 3 / Math.sqrt(s);
      m[i] = k * a * d[i];
      m[i + 1] = k * b * d[i];
    }
  }
  return (x: number) => {
    const i = clamp(Math.floor(x), 0, n - 2);
    const t = x - i;
    const t2 = t * t;
    const t3 = t2 * t;
    return (2 * t3 - 3 * t2 + 1) * ys[i] + (t3 - 2 * t2 + t) * m[i] + (-2 * t3 + 3 * t2) * ys[i + 1] + (t3 - t2) * m[i + 1];
  };
}

/** Curve of a period as SAMPLES heights between 0 (bottom) and 1 (top), plus its scale. */
function shape(points: SummitPoint[]) {
  const ys = points.map((p) => p.value);
  const lo0 = Math.min(...ys);
  const hi0 = Math.max(...ys);
  const span = hi0 - lo0 || Math.abs(hi0) || 1;
  const lo = lo0 - span * 0.12;
  const hi = hi0 + span * 0.06;
  const f = monotone(ys);
  const curve = Array.from({ length: SAMPLES }, (_, k) => (f((k / (SAMPLES - 1)) * (ys.length - 1)) - lo) / (hi - lo));
  return { curve, peak: ys.indexOf(hi0) };
}

const sampleAt = (curve: number[], u: number) => {
  const f = clamp(u, 0, 1) * (curve.length - 1);
  const i = Math.min(curve.length - 2, Math.floor(f));
  return curve[i] + (curve[i + 1] - curve[i]) * (f - i);
};

function usePrefersReducedMotion() {
  const [reduced, setReduced] = React.useState(false);
  React.useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const on = () => setReduced(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return reduced;
}

/** Runs `step(eased 0..1)` on every animation frame for `ms`. Returns a cancel function. */
function tween(ms: number, ease: (t: number) => number, step: (v: number) => void, delay = 0) {
  let raf = 0;
  let start = -1;
  const frame = (now: number) => {
    if (start < 0) start = now + delay;
    const t = clamp((now - start) / ms, 0, 1);
    step(ease(t));
    if (t < 1) raf = requestAnimationFrame(frame);
  };
  raf = requestAnimationFrame(frame);
  return () => cancelAnimationFrame(raf);
}

/* ---------- component ---------- */

/**
 * Summit Chart: a KPI card whose area chart draws itself in, plants a flag on the highest point and
 * counts the headline number up. Switch periods (the curve morphs), scrub with the pointer or the
 * arrow keys. Light/dark through theme tokens, right-to-left aware, numbers formatted with Intl.
 */
export function SummitChart({
  title,
  description,
  periods,
  defaultPeriodId,
  periodId,
  onPeriodChange,
  locale = "en-US",
  formatOptions,
  formatValue,
  accent = "#e8613c",
  positiveColor = "#16a34a",
  negativeColor = "#dc2626",
  peakLabel = "Peak",
  chartLabel,
  height = 168,
  animate = true,
  mirrorInRtl = true,
  className = "",
}: SummitChartProps) {
  const uid = React.useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const rootRef = React.useRef<HTMLDivElement>(null);
  const plotRef = React.useRef<HTMLDivElement>(null);
  const reducedMotion = usePrefersReducedMotion();
  const still = reducedMotion || !animate;
  /** CSS transition, or none when motion is off */
  const tr = (t: string) => (still ? "none" : t);

  /* selected period (controlled or not) */
  const [ownId, setOwnId] = React.useState(defaultPeriodId ?? periods[0]?.id);
  const currentId = periodId ?? ownId;
  const period = periods.find((p) => p.id === currentId) ?? periods[0];
  const index = Math.max(0, periods.indexOf(period));
  const choose = (id: string) => {
    if (periodId === undefined) setOwnId(id);
    if (id !== currentId) onPeriodChange?.(id);
  };

  const points = period.points;
  const total = period.total ?? points.reduce((s, p) => s + p.value, 0);
  const target = React.useMemo(() => shape(points), [points]);

  /* formatting */
  const fmt = React.useMemo(() => {
    if (formatValue) return formatValue;
    const nf = new Intl.NumberFormat(locale, formatOptions ?? { maximumFractionDigits: 0 });
    return (v: number) => nf.format(v);
  }, [formatValue, locale, formatOptions]);
  const pct = React.useMemo(
    () => new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 1, signDisplay: "always" }),
    [locale],
  );

  /* size + direction */
  const [width, setWidth] = React.useState(400);
  const [rtl, setRtl] = React.useState(false);
  React.useLayoutEffect(() => {
    const el = plotRef.current;
    if (!el) return;
    const read = () => setWidth(Math.max(120, el.clientWidth));
    read();
    const ro = new ResizeObserver(read);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  React.useLayoutEffect(() => {
    const isRtl = rootRef.current ? getComputedStyle(rootRef.current).direction === "rtl" : false;
    if (isRtl !== rtl) setRtl(isRtl);
  });
  const mirror = rtl && mirrorInRtl;

  /* animation state */
  const [curve, setCurve] = React.useState(target.curve);
  const curveRef = React.useRef(curve);
  curveRef.current = curve;
  const [draw, setDraw] = React.useState(0);
  const [shown, setShown] = React.useState(0);
  const shownRef = React.useRef(0);
  shownRef.current = shown;
  const [morphing, setMorphing] = React.useState(false);
  const started = React.useRef(false);

  // intro: when the card first scrolls into view
  React.useEffect(() => {
    if (still) {
      started.current = true;
      setDraw(1);
      setShown(total);
      return;
    }
    const el = rootRef.current;
    if (!el || started.current) return;
    let stopDraw = () => {};
    let stopCount = () => {};
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting || started.current) return;
      started.current = true;
      io.disconnect();
      stopDraw = tween(1500, easeInOut, setDraw, 150);
      stopCount = tween(1400, easeOut, (v) => setShown(total * v), 450);
    });
    io.observe(el);
    return () => {
      io.disconnect();
      stopDraw();
      stopCount();
    };
    // total is read once for the intro; later changes are handled by the morph effect
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [still]);

  // period / data change: morph the curve and roll the number
  const firstRun = React.useRef(true);
  React.useEffect(() => {
    if (firstRun.current) {
      firstRun.current = false;
      return;
    }
    if (still || !started.current) {
      setCurve(target.curve);
      if (started.current) setShown(total);
      return;
    }
    const from = curveRef.current;
    const fromValue = shownRef.current;
    setMorphing(true);
    setDraw(1);
    const stopCurve = tween(700, easeInOut, (v) => {
      setCurve(from.map((y, k) => y + (target.curve[k] - y) * v));
      if (v >= 1) setMorphing(false);
    });
    const stopCount = tween(800, easeOut, (v) => setShown(fromValue + (total - fromValue) * v));
    return () => {
      stopCurve();
      stopCount();
    };
  }, [target, total, still]);

  /* geometry */
  const padTop = 40;
  const padBottom = 6;
  const plotH = height - padTop - padBottom;
  const xAt = (u: number) => (mirror ? 1 - u : u) * width;
  const yAt = (h: number) => padTop + (1 - h) * plotH;
  const n = points.length;
  const uOf = (i: number) => (n > 1 ? i / (n - 1) : 0.5);

  const line = curve.map((h, k) => `${k ? "L" : "M"}${xAt(k / (SAMPLES - 1)).toFixed(2)} ${yAt(h).toFixed(2)}`).join(" ");
  const area = `${line} L${xAt(1).toFixed(2)} ${height} L${xAt(0).toFixed(2)} ${height} Z`;
  const revealW = draw * (width + 8);
  const revealX = mirror ? width + 4 - revealW : -4;

  /* scrubbing (pointer + keyboard) */
  const [active, setActive] = React.useState<number | null>(null);
  const pick = (clientX: number) => {
    const r = plotRef.current!.getBoundingClientRect();
    let u = clamp((clientX - r.left) / r.width, 0, 1);
    if (mirror) u = 1 - u;
    setActive(Math.round(u * (n - 1)));
  };
  const onKey = (e: React.KeyboardEvent) => {
    const cur = active ?? target.peak;
    const fwd = mirror ? "ArrowLeft" : "ArrowRight";
    const back = mirror ? "ArrowRight" : "ArrowLeft";
    let next: number | null = cur;
    if (e.key === fwd || e.key === "ArrowUp") next = Math.min(n - 1, cur + 1);
    else if (e.key === back || e.key === "ArrowDown") next = Math.max(0, cur - 1);
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = n - 1;
    else if (e.key === "Escape") next = null;
    else return;
    e.preventDefault();
    setActive(next);
  };
  React.useEffect(() => setActive((a) => (a === null ? a : Math.min(a, n - 1))), [n]);

  const peak = target.peak;
  const peakU = uOf(peak);
  const peakX = xAt(peakU);
  const peakY = yAt(sampleAt(curve, peakU));
  const flagOn = draw >= peakU - 0.001 && !morphing && active !== peak;
  const cometOn = draw > 0.01 && draw < 0.999;
  const cometX = xAt(draw);
  const cometY = yAt(sampleAt(curve, draw));
  const activeX = active === null ? 0 : xAt(uOf(active));
  const activeY = active === null ? 0 : yAt(sampleAt(curve, uOf(active)));
  const valueText = (i: number) => `${points[i].label}: ${fmt(points[i].value)}`;
  const flagText = `${peakLabel} · ${points[peak]?.label ?? ""}`;
  const edge = (x: number, half: number) => clamp(x, half, width - half);

  const change = period.change;
  const changeColor = change !== undefined && change < 0 ? negativeColor : positiveColor;
  const axisIdx = n > 2 ? [0, Math.floor((n - 1) / 2), n - 1] : n === 2 ? [0, 1] : [0];

  /* tabs keyboard */
  const tabRefs = React.useRef<(HTMLButtonElement | null)[]>([]);
  const onTabKey = (e: React.KeyboardEvent) => {
    const fwd = rtl ? "ArrowLeft" : "ArrowRight";
    const back = rtl ? "ArrowRight" : "ArrowLeft";
    let i = index;
    if (e.key === fwd) i = (index + 1) % periods.length;
    else if (e.key === back) i = (index - 1 + periods.length) % periods.length;
    else if (e.key === "Home") i = 0;
    else if (e.key === "End") i = periods.length - 1;
    else return;
    e.preventDefault();
    choose(periods[i].id);
    tabRefs.current[i]?.focus();
  };

  return (
    <div
      ref={rootRef}
      className={`relative w-full max-w-md overflow-hidden rounded-3xl border border-border bg-card p-5 text-card-foreground shadow-sm sm:p-6 ${className}`}
      style={{ ["--summit-accent" as string]: accent }}
    >
      {/* header */}
      <div className="relative flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-sm font-medium text-foreground">{title}</p>
          {description && <p className="truncate text-xs text-muted-foreground">{description}</p>}
        </div>
        {periods.length > 1 && (
          <div role="tablist" aria-label={title} onKeyDown={onTabKey} className="relative grid auto-cols-fr grid-flow-col rounded-full bg-muted p-1">
            <span
              aria-hidden
              className="absolute inset-y-1 rounded-full bg-background shadow-sm ring-1 ring-border transition-[inset-inline-start] duration-300 ease-out motion-reduce:transition-none"
              style={{
                width: `calc((100% - 0.5rem) / ${periods.length})`,
                insetInlineStart: `calc(0.25rem + (100% - 0.5rem) * ${index} / ${periods.length})`,
              }}
            />
            {periods.map((p, i) => (
              <button
                key={p.id}
                ref={(el) => {
                  tabRefs.current[i] = el;
                }}
                type="button"
                role="tab"
                aria-selected={i === index}
                tabIndex={i === index ? 0 : -1}
                onClick={() => choose(p.id)}
                className={`relative z-10 rounded-full px-3 py-1 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                  i === index ? "text-foreground" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* headline */}
      <div className="relative mt-4 flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <p className="text-4xl font-semibold tracking-tight tabular-nums rtl:tracking-normal">
          <span aria-hidden>{fmt(shown)}</span>
          <span className="sr-only">{fmt(total)}</span>
        </p>
        {change !== undefined && (
          <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <span
              className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-medium tabular-nums"
              style={{ color: changeColor, background: `color-mix(in oklab, ${changeColor} 13%, transparent)` }}
            >
              <svg viewBox="0 0 10 10" aria-hidden className={`size-2.5 ${change < 0 ? "rotate-180" : ""}`}>
                <path d="M5 1.5 9 7.5H1z" fill="currentColor" />
              </svg>
              <span dir="ltr">{pct.format(change / 100)}</span>
            </span>
            {period.comparisonLabel}
          </p>
        )}
      </div>

      {/* chart */}
      <div
        ref={plotRef}
        role="slider"
        tabIndex={0}
        aria-label={chartLabel ?? `${title} chart`}
        aria-valuemin={0}
        aria-valuemax={Math.max(0, n - 1)}
        aria-valuenow={active ?? peak}
        aria-valuetext={valueText(active ?? peak)}
        onPointerMove={(e) => pick(e.clientX)}
        onPointerDown={(e) => pick(e.clientX)}
        onPointerLeave={() => setActive(null)}
        onFocus={() => setActive((a) => a ?? peak)}
        onBlur={() => setActive(null)}
        onKeyDown={onKey}
        className="relative mt-3 cursor-crosshair touch-pan-y select-none rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-card"
        style={{ height }}
      >
        {/* soft light behind the peak */}
        <div
          aria-hidden
          className="pointer-events-none absolute size-56 rounded-full transition-[left,top,opacity] duration-700 ease-out motion-reduce:transition-none"
          style={{
            left: peakX,
            top: peakY,
            transform: "translate(-50%, -50%)",
            opacity: flagOn || active === peak ? 1 : 0,
            background: "radial-gradient(closest-side, color-mix(in oklab, var(--summit-accent) 24%, transparent), transparent)",
          }}
        />
        <svg width={width} height={height} className="relative block overflow-visible" aria-hidden>
          <defs>
            <linearGradient id={`${uid}-fill`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--summit-accent)" stopOpacity={0.3} />
              <stop offset="100%" stopColor="var(--summit-accent)" stopOpacity={0} />
            </linearGradient>
            <clipPath id={`${uid}-reveal`}>
              <rect x={revealX} y={-20} width={revealW} height={height + 40} />
            </clipPath>
          </defs>

          {[0, 1 / 3, 2 / 3, 1].map((g) => (
            <line key={g} x1={0} x2={width} y1={yAt(g * 0.94)} y2={yAt(g * 0.94)} className="stroke-border" strokeDasharray="2 5" />
          ))}

          <g clipPath={`url(#${uid}-reveal)`}>
            <path d={area} fill={`url(#${uid}-fill)`} />
            <path d={line} fill="none" stroke="var(--summit-accent)" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" />
          </g>

          {/* comet head while drawing */}
          <g style={{ opacity: cometOn ? 1 : 0, transition: tr("opacity 250ms") }}>
            <circle cx={cometX} cy={cometY} r={11} fill="var(--summit-accent)" opacity={0.18} />
            <circle cx={cometX} cy={cometY} r={4} fill="var(--summit-accent)" />
          </g>

          {/* peak flag */}
          <g style={{ opacity: flagOn ? 1 : 0, transition: tr("opacity 300ms") }}>
            <circle
              cx={peakX}
              cy={peakY}
              r={7}
              fill="none"
              stroke="var(--summit-accent)"
              strokeWidth={1.5}
              style={{
                transformBox: "fill-box",
                transformOrigin: "center",
                transform: flagOn ? "scale(2.6)" : "scale(0.4)",
                opacity: flagOn ? 0 : 0.7,
                transition: flagOn ? tr("transform 900ms cubic-bezier(.2,.7,.3,1), opacity 900ms ease-out") : "none",
              }}
            />
            <line
              x1={peakX}
              x2={peakX}
              y1={peakY - 6}
              y2={peakY - 26}
              stroke="var(--summit-accent)"
              strokeWidth={1.5}
              strokeLinecap="round"
              style={{
                transformBox: "fill-box",
                transformOrigin: "50% 100%",
                transform: flagOn ? "scaleY(1)" : "scaleY(0)",
                transition: tr("transform 450ms cubic-bezier(.3,1.4,.5,1)"),
              }}
            />
            <circle cx={peakX} cy={peakY} r={4.5} className="fill-card" stroke="var(--summit-accent)" strokeWidth={2.5} />
          </g>

          {/* scrub guide */}
          {active !== null && (
            <g>
              <line x1={activeX} x2={activeX} y1={padTop - 8} y2={height} className="stroke-foreground/25" strokeDasharray="3 3" />
              <circle cx={activeX} cy={activeY} r={10} fill="var(--summit-accent)" opacity={0.2} />
              <circle cx={activeX} cy={activeY} r={4.5} className="fill-card" stroke="var(--summit-accent)" strokeWidth={2.5} />
            </g>
          )}
        </svg>

        {/* flag label */}
        <div
          aria-hidden
          className="pointer-events-none absolute flex items-center gap-1.5 whitespace-nowrap rounded-full bg-foreground px-2.5 py-1 text-[11px] font-medium text-background shadow-md"
          style={{
            left: edge(peakX, 52),
            top: peakY - 30,
            opacity: flagOn ? 1 : 0,
            transform: `translate(-50%, ${flagOn ? "-100%" : "calc(-100% + 8px)"}) scale(${flagOn ? 1 : 0.9})`,
            transition: tr("opacity 300ms ease-out 120ms, transform 450ms cubic-bezier(.3,1.4,.5,1) 120ms"),
          }}
        >
          <span className="size-1.5 rounded-full" style={{ background: "var(--summit-accent)" }} />
          {flagText}
        </div>

        {/* tooltip */}
        {active !== null && points[active] && (
          <div
            aria-hidden
            className="pointer-events-none absolute z-10 whitespace-nowrap rounded-lg border border-border bg-popover px-2.5 py-1.5 text-popover-foreground shadow-lg"
            style={{ left: edge(activeX, 56), top: activeY - 16, transform: "translate(-50%, -100%)" }}
          >
            <p className="text-[11px] leading-tight text-muted-foreground">{points[active].label}</p>
            <p className="text-sm font-semibold leading-tight tabular-nums">{fmt(points[active].value)}</p>
          </div>
        )}
      </div>

      {/* axis */}
      <div className="relative mt-2 flex justify-between text-[11px] text-muted-foreground" style={rtl && !mirrorInRtl ? { direction: "ltr" } : undefined}>
        {axisIdx.map((i) => (
          <span key={i}>{points[i]?.label}</span>
        ))}
      </div>
    </div>
  );
}

export default SummitChart;

```

