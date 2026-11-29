import SummitChart from "../components/SummitChart";
import { Counter } from "../components/Counter";
import { ArrowIcon } from "../components/Icons";
import { Bar, Kicker, SectionLink, SignalDot, Swatch, TransactionRow, formatUsd } from "../components/ui";
import { LAYOUT, MOTION } from "../config";
import { absoluteBalance, netBalance, previewEnvelopes } from "../lib/finance";
import { useAssistant, useRepository } from "../services/context";
import { categoryColor, tokens } from "../tokens";
import type { GoTo } from "../types";
import type { ReactNode } from "react";

function Footnote({ children, number }: { children: ReactNode; number?: number }) {
  return (
    <span className="whitespace-nowrap not-italic">
      <span className="font-sans text-[0.82em] font-medium underline decoration-persimmon decoration-2 underline-offset-[5px]">
        {children}
      </span>
      {number && <sup className="ml-0.5 font-mono text-[10px] text-persimmon-ink">{number}</sup>}
    </span>
  );
}

export function MonthlyBrief({ go }: { go: GoTo }) {
  const starterPrompts = useAssistant().getStarterPrompts();
  return (
    <section className="rise lg:col-span-7">
      <div className="flex items-center gap-2">
        <SignalDot />
        <Kicker className="text-ink">Your November, read back to you</Kicker>
      </div>
      <p className="mt-4 font-serif text-[27px] leading-[1.18] text-ink lg:text-[34px]">
        You're running <Footnote number={1}>$212 lighter</Footnote> than October, mostly because the trip refund came in. Eating out is the one
        soft spot: <Footnote number={2}>$241</Footnote> so far, and <em>Lolita's</em> accounts for nearly half of it. Lisbon is still
        on schedule if <Footnote number={3}>$212</Footnote> moves over today.
      </p>
      <ol className="mt-5 grid gap-1 font-mono text-[10.5px] leading-relaxed text-ink-3 sm:grid-cols-3 sm:gap-4">
        <li><span className="text-persimmon-ink">1</span> 28 days, 41 transactions</li>
        <li><span className="text-persimmon-ink">2</span> 9 of 14 visits at Lolita's</li>
        <li><span className="text-persimmon-ink">3</span> Goal pace · May 2027</li>
      </ol>
      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
        <button
          onClick={() => go("ask")}
          className="group flex flex-1 items-center justify-between border border-ink bg-card px-4 py-3 text-left text-[15px] text-ink-3 transition-shadow hover:shadow-[4px_4px_0_var(--color-ink)]"
        >
          <span>
            Ask about your money
            <span className="caret ml-0.5 text-ink">|</span>
          </span>
          <ArrowIcon className="size-4 text-ink transition-transform group-hover:translate-x-1" />
        </button>
        <div className="flex gap-2 overflow-x-auto text-[13px]">
          {starterPrompts.map((question) => (
            <button
              key={question}
              onClick={() => go("ask")}
              className="shrink-0 border-b border-ink-3 pb-0.5 text-ink-2 hover:border-persimmon hover:text-ink"
            >
              {question}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

export function NetPosition() {
  const accounts = useRepository().getAccounts();
  const absoluteTotal = absoluteBalance(accounts);
  return (
    <section className="lg:col-span-5 lg:border-l lg:border-rule lg:pl-10">
      <Kicker>Net position · all accounts</Kicker>
      <div className="mt-3 text-[56px] font-medium leading-none tracking-[-0.04em] lg:text-[64px]">
        <Counter value={netBalance(accounts)} format={(value) => formatUsd(value)} />
      </div>
      <div className="mt-2 flex items-center gap-2 font-mono text-[11px] text-cobalt">+ $1,904.18 since the 1st</div>
      <div className="mt-6 flex h-2.5 gap-[2px]">
        {accounts.map((account) => (
          <div
            key={account.name}
            className="grow-x h-full"
            style={{ width: `${(Math.abs(account.balance) / absoluteTotal) * 100}%`, background: account.color }}
          />
        ))}
      </div>
      <ul className="mt-4">
        {accounts.map((account) => (
          <li key={account.name} className="flex items-baseline gap-3 border-b border-rule py-2.5 last:border-0">
            <span className="size-2" style={{ background: account.color }} />
            <span className="text-[14px]">{account.name}</span>
            <span className="hidden font-mono text-[10.5px] text-ink-3 sm:inline">{account.bank}</span>
            <span className="ml-auto tnum text-[14px]">{formatUsd(account.balance)}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function SpendingChart() {
  const cashflow = useRepository().getCashflow();
  return (
    <section className="border border-ink bg-card p-5 lg:col-span-7 lg:p-6">
      <SummitChart
        title="Spending"
        description="What left your accounts, by day"
        periods={cashflow}
        defaultPeriodId="month"
        formatOptions={{ style: "currency", currency: "USD", maximumFractionDigits: 0 }}
        accent={tokens.persimmon}
        positiveColor={tokens.persimmonDeep}
        negativeColor={tokens.cobalt}
        peakLabel="Peak"
        height={LAYOUT.spendingChartHeight}
      />
      <p className="mt-4 border-t border-dashed border-rule pt-3 font-serif text-[17px] italic text-ink-2">
        The spike on the 13th is the annual car insurance. I've marked it as a one-off so it won't skew your average.
      </p>
    </section>
  );
}

export function NudgeList() {
  const nudges = useRepository().getNudges();
  return (
    <section className="lg:col-span-5">
      <div className="flex items-baseline justify-between">
        <Kicker className="text-ink">Worth a look</Kicker>
        <span className="font-mono text-[10.5px] text-ink-3">{nudges.length} notes</span>
      </div>
      <ul className="mt-3">
        {nudges.map((nudge, index) => (
          <li key={nudge.title} className="rise border-t border-ink py-4" style={{ animationDelay: `${MOTION.nudgeStaggerStartMs + index * MOTION.nudgeStaggerStepMs}ms` }}>
            <div className="flex items-baseline gap-3">
              <span className="font-mono text-[10.5px] text-persimmon-ink">0{index + 1}</span>
              <div className="flex-1">
                <div className="font-mono text-[10px] uppercase tracking-[0.16em] text-ink-3">{nudge.tag}</div>
                <h3 className="mt-1 font-serif text-[23px] leading-[1.1]">{nudge.title}</h3>
                <p className="mt-1.5 text-[14px] leading-relaxed text-ink-2">{nudge.body}</p>
                {/* shortcut: nudge actions are inert in this sample, wire them when FinPulse can move money */}
                <div className="mt-3 flex gap-4 text-[13px]">
                  <button className="bg-ink px-3 py-1.5 text-paper transition-transform active:translate-y-px">{nudge.action}</button>
                  <button className="text-ink-3 hover:text-ink">Not now</button>
                </div>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function EnvelopePreview({ go }: { go: GoTo }) {
  const envelopes = previewEnvelopes(useRepository().getEnvelopes(), LAYOUT.homePreviewEnvelopes);
  return (
    <section className="lg:col-span-5">
      <div className="flex items-baseline justify-between border-b border-ink pb-2">
        <h2 className="font-serif text-[30px] leading-none">Envelopes</h2>
        <SectionLink onClick={() => go("plans")}>All plans →</SectionLink>
      </div>
      <ul className="mt-2">
        {envelopes.map((envelope) => (
          <li key={envelope.category} className="py-3">
            <div className="mb-2 flex items-baseline gap-2 text-[14px]">
              <Swatch category={envelope.category} /> {envelope.category}
              <span className="ml-auto tnum">{formatUsd(envelope.spent, false)}</span>
              <span className="tnum text-ink-3">/ {formatUsd(envelope.limit, false)}</span>
            </div>
            <Bar spent={envelope.spent} limit={envelope.limit} color={categoryColor[envelope.category]} />
          </li>
        ))}
      </ul>
    </section>
  );
}

export function RecentTransactions({ go }: { go: GoTo }) {
  const recent = useRepository().getTransactions().slice(0, LAYOUT.homeRecentTransactions);
  return (
    <section className="lg:col-span-7">
      <div className="flex items-baseline justify-between border-b border-ink pb-2">
        <h2 className="font-serif text-[30px] leading-none">Lately</h2>
        <SectionLink onClick={() => go("ledger")}>Full ledger →</SectionLink>
      </div>
      {recent.map((transaction) => (
        <TransactionRow key={transaction.id} transaction={transaction} />
      ))}
    </section>
  );
}
