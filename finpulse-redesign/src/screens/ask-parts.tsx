import type { ReactNode } from "react";
import { MOTION } from "../config";
import { formatUsd } from "../lib/format";
import { useRepository } from "../services/context";
import { Kicker, SignalDot } from "../components/ui";
import type { ChatMessage } from "../types";

export function EatOutChart() {
  const repository = useRepository();
  const rows = repository.getEatOutBreakdown();
  const longest = Math.max(...rows.map((row) => row.amount));
  const total = rows.reduce((sum, row) => sum + row.amount, 0);
  const limit = repository.getEnvelopes().find((envelope) => envelope.category === "Eating out")?.limit ?? 0;
  return (
    <div className="mt-4 border border-rule bg-card p-4">
      <div className="flex justify-between font-mono text-[10px] uppercase tracking-[0.14em] text-ink-3">
        <span>Eating out · November</span>
        <span>
          {formatUsd(total)} / {formatUsd(limit, false)}
        </span>
      </div>
      <ul className="mt-3 space-y-2.5">
        {rows.map((row, index) => (
          <li key={row.merchant} className="grid grid-cols-[150px_1fr_64px] items-center gap-3 text-[13px] max-sm:grid-cols-[110px_1fr_56px]">
            <span className="truncate">{row.merchant}</span>
            <span className="h-[14px] bg-paper-3/60">
              <span
                className="grow-x block h-full"
                style={{
                  width: `${(row.amount / longest) * 100}%`,
                  background: index === 0 ? "var(--color-persimmon)" : "var(--color-ink-2)",
                  animationDelay: `${index * MOTION.barStaggerStepMs}ms`,
                }}
              />
            </span>
            <span className="tnum text-right">
              {formatUsd(row.amount, false)} <span className="font-mono text-[10px] text-ink-3">×{row.visits}</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function LisbonChart() {
  const width = 100;
  const goal = useRepository().getGoals().find((candidate) => candidate.name === "Lisbon in May");
  if (!goal) return null;
  return (
    <div className="mt-4 border border-rule bg-card p-4">
      <div className="flex justify-between font-mono text-[10px] uppercase tracking-[0.14em] text-ink-3">
        <span>Lisbon in May</span>
        <span>target {formatUsd(goal.target, false)}</span>
      </div>
      <svg viewBox={`0 0 ${width} 34`} className="mt-3 h-24 w-full overflow-visible" preserveAspectRatio="none">
        <line x1="0" x2={width} y1="4" y2="4" stroke="var(--color-ink)" strokeDasharray="1 1.5" strokeWidth=".4" />
        <polyline points="0,30 16,27 33,23 50,20" fill="none" stroke="var(--color-ink)" strokeWidth="1" vectorEffect="non-scaling-stroke" />
        <polyline points="50,20 100,7.5" fill="none" stroke="var(--color-ink-3)" strokeWidth="1" strokeDasharray="3 3" vectorEffect="non-scaling-stroke" />
        <polyline points="50,20 58,13 100,3" fill="none" stroke="var(--color-persimmon)" strokeWidth="2" vectorEffect="non-scaling-stroke" />
      </svg>
      <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1 font-mono text-[10.5px] text-ink-2">
        <span className="flex items-center gap-1.5">
          <span className="h-[2px] w-4 bg-ink" />
          saved so far {formatUsd(goal.saved, false)}
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-0 w-4 border-t border-dashed border-ink-3" />
          current pace {formatUsd(goal.projection?.atCurrentPace ?? goal.saved, false)}
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-[2px] w-4 bg-persimmon" />
          with the change {formatUsd(goal.projection?.withChange ?? goal.saved, false)}
        </span>
      </div>
    </div>
  );
}

export function MessageBubble({ message, index }: { message: ChatMessage; index: number }) {
  if (message.from === "me") {
    return (
      <div className="rise flex justify-end" style={{ animationDelay: `${index * MOTION.bubbleStaggerStepMs}ms` }}>
        <div className="max-w-[78%] bg-ink px-4 py-2.5 text-[15px] leading-snug text-paper">{message.text}</div>
      </div>
    );
  }
  return (
    <div className="rise grid grid-cols-[28px_1fr] gap-3" style={{ animationDelay: `${index * MOTION.bubbleStaggerStepMs}ms` }}>
      <SignalDot className="mt-2 size-2.5 bg-persimmon" />
      <div>
        <p className="font-serif text-[22px] leading-[1.28] lg:text-[24px]">{message.text}</p>
        {message.viz === "eatout" && <EatOutChart />}
        {message.viz === "lisbon" && <LisbonChart />}
        {message.actions && (
          <div className="mt-4 flex flex-wrap gap-2">
            {message.actions.map((action, actionIndex) => (
              <button
                key={action}
                className={`px-3 py-1.5 text-[13px] transition-transform active:translate-y-px ${actionIndex === 0 ? "bg-ink text-paper" : "border border-ink text-ink hover:bg-paper-2"}`}
              >
                {action}
              </button>
            ))}
          </div>
        )}
        {message.sources && (
          <div className="mt-3 font-mono text-[10.5px] text-ink-3">
            Read from: {message.sources} · <span className="underline underline-offset-2">show</span>
          </div>
        )}
      </div>
    </div>
  );
}

export function ThinkingIndicator() {
  return (
    <div className="grid grid-cols-[28px_1fr] gap-3">
      <SignalDot className="mt-2 size-2.5 bg-persimmon" />
      <div className="flex items-center gap-1 pt-2 font-mono text-[11px] text-ink-3">
        reading your ledger
        {[0, 1, 2].map((dot) => (
          <span key={dot} style={{ animation: `dots 1s ${dot * 0.15}s infinite` }}>
            .
          </span>
        ))}
      </div>
    </div>
  );
}

export function AskSidebar() {
  const { facts, memories } = useRepository().getAssistantPanel();
  return (
    <aside className="hidden lg:block">
      <div className="sticky top-10 space-y-8">
        <div>
          <Kicker className="text-ink">What I can see</Kicker>
          <ul className="mt-3 space-y-2 text-[13.5px] text-ink-2">
            {facts.map((fact) => (
              <li key={fact.label} className="flex justify-between border-b border-rule pb-2">
                <span>{fact.label}</span>
                <span className={fact.accent ? "text-persimmon-ink" : "tnum"}>{fact.value}</span>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <Kicker className="text-ink">Remembered about you</Kicker>
          <ul className="mt-3 space-y-3 font-serif text-[18px] leading-snug text-ink-2">
            {memories.map((note) => (
              <li key={note}>{note}</li>
            ))}
          </ul>
          <button className="mt-3 font-mono text-[10.5px] text-ink-3 underline underline-offset-2">Edit what I remember</button>
        </div>
        <p className="border border-dashed border-ink-3/60 p-3 font-mono text-[10.5px] leading-relaxed text-ink-3">
          Sample conversation. Answers are scripted for this demo.
        </p>
      </div>
    </aside>
  );
}

export function SuggestionChips({ questions, onPick }: { questions: string[]; onPick: (question: string) => void }) {
  return (
    <div className="mb-3 flex gap-2 overflow-x-auto">
      {questions.map((question) => (
        <button
          key={question}
          onClick={() => onPick(question)}
          className="shrink-0 border border-rule bg-card px-3 py-1.5 text-[13px] text-ink-2 hover:border-ink hover:text-ink"
        >
          {question}
        </button>
      ))}
    </div>
  );
}

export function ChatForm({
  draft,
  onDraftChange,
  onSubmit,
  sendLabel,
}: {
  draft: string;
  onDraftChange: (value: string) => void;
  onSubmit: () => void;
  sendLabel: ReactNode;
}) {
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit();
      }}
      className="flex items-center border border-ink bg-card focus-within:shadow-[4px_4px_0_var(--color-ink)]"
    >
      <input
        value={draft}
        onChange={(event) => onDraftChange(event.target.value)}
        aria-label="Ask about your money"
        placeholder="Ask anything about your spending, bills or goals"
        className="min-w-0 flex-1 bg-transparent px-4 py-3.5 text-[15px] outline-none placeholder:text-ink-3"
      />
      <button className="m-1.5 grid size-9 place-items-center bg-persimmon text-paper" aria-label="Send">
        {sendLabel}
      </button>
    </form>
  );
}
