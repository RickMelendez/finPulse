import type { ReactNode } from "react";

type IconProps = { className?: string };

function StrokeIcon({ className, children }: IconProps & { children: ReactNode }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" className={className ?? "size-5"} aria-hidden>
      {children}
    </svg>
  );
}

export const HomeIcon = (props: IconProps) => (
  <StrokeIcon {...props}><path d="M4 10.5 12 4l8 6.5V20H4z" /><path d="M9.5 20v-5.5h5V20" /></StrokeIcon>
);
export const AskIcon = (props: IconProps) => (
  <StrokeIcon {...props}><path d="M5 5h14v10H10l-5 4z" /><path d="M9 10h.01M12 10h.01M15 10h.01" strokeWidth={2.2} /></StrokeIcon>
);
export const LedgerIcon = (props: IconProps) => (
  <StrokeIcon {...props}><path d="M6 3.5h12v17l-3-1.8-3 1.8-3-1.8-3 1.8z" /><path d="M9 8h6M9 11.5h6M9 15h3.5" /></StrokeIcon>
);
export const PlansIcon = (props: IconProps) => (
  <StrokeIcon {...props}><circle cx="12" cy="12" r="8" /><circle cx="12" cy="12" r="4" /><path d="M12 4v2M20 12h-2" /></StrokeIcon>
);
export const ArrowIcon = (props: IconProps) => (
  <StrokeIcon {...props}><path d="M5 12h14M13 6l6 6-6 6" /></StrokeIcon>
);
export const UpIcon = (props: IconProps) => (
  <StrokeIcon {...props}><path d="M12 19V5M6 11l6-6 6 6" /></StrokeIcon>
);
export const SearchIcon = (props: IconProps) => (
  <StrokeIcon {...props}><circle cx="11" cy="11" r="6" /><path d="m20 20-4.5-4.5" /></StrokeIcon>
);
export const MarkIcon = (props: IconProps) => (
  <svg viewBox="0 0 32 32" className={props.className ?? "size-7"} aria-hidden>
    <rect width="32" height="32" fill="var(--color-ink)" />
    <path d="M6 18h5l3-8 4 13 3-7h5" fill="none" stroke="var(--color-paper)" strokeWidth="2" strokeLinejoin="miter" />
    <circle cx="26" cy="16" r="2" fill="var(--color-persimmon)" />
  </svg>
);
