import type { ReactNode } from "react";
import { formatSignedUsd, formatUsd } from "../lib/format";
import { fillRatio } from "../lib/finance";
import { categoryColor } from "../tokens";
import type { Category, Transaction } from "../types";

export function Kicker({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`font-mono text-[10.5px] uppercase tracking-[0.16em] text-ink-3 ${className}`}>{children}</div>;
}

export function Swatch({ category }: { category: Category }) {
  return <span className="inline-block size-2.5 shrink-0" style={{ background: categoryColor[category] }} />;
}

export function SignalDot({ className = "size-2 bg-persimmon" }: { className?: string }) {
  return <span className={className} />;
}

export function Page({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={["mx-auto max-w-[1180px] px-5 pt-6 lg:px-12 lg:pt-10", className].filter(Boolean).join(" ")}>
      {children}
    </div>
  );
}

export function PageHeader({
  kicker,
  title,
  children,
  className = "flex flex-wrap items-end justify-between gap-4 border-b border-ink pb-4",
  titleClassName = "mt-2 font-serif text-[44px] leading-[0.95] lg:text-[60px]",
}: {
  kicker: ReactNode;
  title: ReactNode;
  children?: ReactNode;
  className?: string;
  titleClassName?: string;
}) {
  return (
    <div className={className}>
      <div>
        <Kicker>{kicker}</Kicker>
        <h1 className={titleClassName}>{title}</h1>
      </div>
      {children}
    </div>
  );
}

type TransactionRowProps = {
  transaction: Transaction;
  onClick?: () => void;
  active?: boolean;
  hideNote?: boolean;
};

export function TransactionRow({ transaction, onClick, active, hideNote }: TransactionRowProps) {
  const isIncome = transaction.amount > 0;
  return (
    <button
      onClick={onClick}
      className={`group grid w-full grid-cols-[1fr_auto] items-baseline gap-x-4 border-b border-rule py-3 text-left transition-colors ${active ? "bg-paper-2" : "hover:bg-paper-2/60"}`}
    >
      <div className="flex min-w-0 items-baseline gap-2.5">
        <Swatch category={transaction.category} />
        <div className="min-w-0">
          <div className="truncate text-[15px]">{transaction.merchant}</div>
          <div className="mt-0.5 truncate font-mono text-[10.5px] text-ink-3">
            {transaction.category} · {transaction.memo}
          </div>
        </div>
      </div>
      <div className={`tnum text-right text-[15px] ${isIncome ? "text-cobalt" : ""}`}>
        {formatSignedUsd(transaction.amount)}
      </div>
      {!hideNote && transaction.note && (
        <div className="col-span-2 mt-2 ml-5 border-l-2 border-persimmon pl-2.5 font-serif text-[16px] italic leading-snug text-ink-2">
          {transaction.note}
        </div>
      )}
    </button>
  );
}

export function Bar({ spent, limit, color }: { spent: number; limit: number; color: string }) {
  const ratio = fillRatio(spent, limit);
  const isOver = spent > limit;
  return (
    <div className="relative h-[7px] bg-paper-3/70">
      <div
        className="grow-x absolute inset-y-0 left-0"
        style={{ width: `${ratio * 100}%`, background: isOver ? "var(--color-persimmon)" : color }}
      />
      {isOver && (
        // The tick marks where the limit sat inside the overshoot.
        <div className="absolute -top-1 bottom-[-4px] w-[2px] bg-ink" style={{ left: `${(limit / spent) * 100}%` }} />
      )}
    </div>
  );
}

export function SectionLink({ onClick, children }: { onClick: () => void; children: ReactNode }) {
  return (
    <button onClick={onClick} className="font-mono text-[11px] text-ink-2 hover:text-persimmon-ink">
      {children}
    </button>
  );
}

export { formatUsd, formatSignedUsd };
