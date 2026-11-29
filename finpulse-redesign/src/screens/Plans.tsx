import { Counter } from "../components/Counter";
import { Bar, Kicker, Page, PageHeader, SignalDot, Swatch, formatUsd } from "../components/ui";
import { goalPercent, goalRatio, remaining, totalPlanned, totalSpent } from "../lib/finance";
import { useRepository } from "../services/context";
import { categoryColor } from "../tokens";

function GoalRing({ ratio }: { ratio: number }) {
  const radius = 34;
  const circumference = 2 * Math.PI * radius;
  return (
    <svg viewBox="0 0 80 80" className="size-[88px] -rotate-90">
      <circle cx="40" cy="40" r={radius} fill="none" stroke="var(--color-paper-3)" strokeWidth="6" />
      <circle
        cx="40"
        cy="40"
        r={radius}
        fill="none"
        stroke="var(--color-ink)"
        strokeWidth="6"
        strokeDasharray={circumference}
        strokeDashoffset={circumference * (1 - ratio)}
        style={{ transition: "stroke-dashoffset 1.2s cubic-bezier(.2,.8,.2,1)" }}
      />
    </svg>
  );
}

export default function Plans() {
  const repository = useRepository();
  const envelopes = repository.getEnvelopes();
  const goals = repository.getGoals();
  const spent = totalSpent(envelopes);
  const planned = totalPlanned(envelopes);

  return (
    <Page className="pb-16">
      <PageHeader kicker="Plans · November envelopes and goals" title="Where it's meant to go.">
        <div className="sm:text-right">
          <Kicker>Spent of planned</Kicker>
          <div className="mt-1 text-[30px] font-medium tracking-[-0.03em]">
            <Counter value={spent} format={(value) => formatUsd(value, false)} /> <span className="text-ink-3">/ {formatUsd(planned, false)}</span>
          </div>
        </div>
      </PageHeader>

      <div className="mt-8 grid gap-12 lg:grid-cols-12">
        <section className="lg:col-span-7">
          <h2 className="font-serif text-[30px] leading-none">Envelopes</h2>
          <ul className="mt-4 border-t border-ink">
            {envelopes.map((envelope) => {
              const left = remaining(envelope);
              return (
                <li key={envelope.category} className="grid grid-cols-[1fr_auto] gap-x-6 gap-y-2 border-b border-rule py-4">
                  <div className="flex items-baseline gap-2.5 text-[16px]">
                    <Swatch category={envelope.category} />
                    {envelope.category}
                    {envelope.note && (
                      <span className={`font-mono text-[10.5px] ${left < 0 ? "text-persimmon-ink" : "text-ink-3"}`}>{envelope.note}</span>
                    )}
                  </div>
                  <div className="tnum text-right text-[15px]">
                    {left >= 0 ? `${formatUsd(left, false)} left` : <span className="text-persimmon-ink">{formatUsd(-left)} over</span>}
                  </div>
                  <div className="col-span-2">
                    <Bar spent={envelope.spent} limit={envelope.limit} color={categoryColor[envelope.category]} />
                  </div>
                  <div className="col-span-2 flex justify-between font-mono text-[10.5px] text-ink-3">
                    <span>{formatUsd(envelope.spent)} spent</span>
                    <span>of {formatUsd(envelope.limit, false)}</span>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>

        <section className="lg:col-span-5">
          <h2 className="font-serif text-[30px] leading-none">Goals</h2>
          <ul className="mt-4 border-t border-ink">
            {goals.map((goal) => (
              <li key={goal.name} className="flex items-center gap-5 border-b border-rule py-5">
                <div className="relative">
                  <GoalRing ratio={goalRatio(goal)} />
                  <span className="absolute inset-0 grid place-items-center tnum text-[15px]">{goalPercent(goal)}%</span>
                </div>
                <div className="flex-1">
                  <div className="font-serif text-[24px] leading-none">{goal.name}</div>
                  <div className="tnum mt-2 text-[14px]">
                    {formatUsd(goal.saved, false)} <span className="text-ink-3">of {formatUsd(goal.target, false)}</span>
                  </div>
                  <div className="mt-1 font-mono text-[10.5px] text-ink-3">
                    {formatUsd(goal.monthly, false)}/mo · by {goal.by}
                  </div>
                </div>
              </li>
            ))}
          </ul>
          <div className="mt-6 bg-ink p-5 text-paper">
            <div className="flex items-center gap-2">
              <SignalDot />
              <span className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-paper/60">Suggestion</span>
            </div>
            <p className="mt-2 font-serif text-[22px] leading-snug">
              Move $25 from Groceries to Eating out for the last two days, and keep Lisbon's $212 untouched.
            </p>
            <div className="mt-4 flex gap-3 text-[13px]">
              <button className="bg-paper px-3 py-1.5 text-ink">Do it</button>
              <button className="text-paper/70">Leave as is</button>
            </div>
          </div>
        </section>
      </div>
    </Page>
  );
}
