import { useMemo, useState } from "react";
import { SearchIcon } from "../components/Icons";
import { Kicker, Page, PageHeader, SignalDot, Swatch, TransactionRow, formatSignedUsd, formatUsd } from "../components/ui";
import { LEDGER_FILTERS } from "../config";
import { sumAmounts } from "../lib/format";
import { groupByDay } from "../lib/finance";
import { useRepository } from "../services/context";
import { withViewTransition } from "../lib/view-transition";

type LedgerFilter = (typeof LEDGER_FILTERS)[number];

export default function Ledger() {
  const transactions = useRepository().getTransactions();
  const [filter, setFilter] = useState<LedgerFilter>("All");
  const [selectedId, setSelectedId] = useState(transactions[0]?.id);

  const setFilterWithTransition = (next: LedgerFilter) => {
    withViewTransition(() => setFilter(next));
  };

  const visible = useMemo(
    () => transactions.filter((transaction) => filter === "All" || transaction.category === filter),
    [filter, transactions],
  );
  const groups = useMemo(() => groupByDay(visible), [visible]);
  const spentTotal = sumAmounts(visible, (amount) => amount < 0);
  const incomeTotal = sumAmounts(visible, (amount) => amount > 0);
  const selected = transactions.find((transaction) => transaction.id === selectedId) ?? transactions[0];
  if (!selected) return <Page>{null}</Page>;

  return (
    <Page className="grid gap-10 lg:grid-cols-[1fr_340px]">
      <div className="min-w-0">
        <PageHeader kicker="Ledger · last 7 days" title="Every dollar, in order.">
          <div className="flex gap-8 sm:text-right lg:pb-1">
            <div>
              <Kicker>Out</Kicker>
              <div className="tnum mt-1 text-[22px]">{formatUsd(Math.abs(spentTotal))}</div>
            </div>
            <div>
              <Kicker>In</Kicker>
              <div className="tnum mt-1 text-[22px] text-cobalt">{formatUsd(incomeTotal)}</div>
            </div>
          </div>
        </PageHeader>
        <div className="mt-5 flex items-center gap-3">
          {/* shortcut: search is visual only (no filtering), hook it up when this demo gets a real ledger */}
          <label className="flex flex-1 items-center gap-2 border border-rule bg-card px-3 py-2 text-ink-3 focus-within:border-ink">
            <SearchIcon className="size-4" />
            <input
              aria-label="Search transactions"
              placeholder="Search merchants, or ask “coffee this month”"
              className="min-w-0 flex-1 bg-transparent text-[14px] text-ink outline-none placeholder:text-ink-3"
            />
          </label>
        </div>
        <div className="mt-3 flex gap-1.5 overflow-x-auto pb-1">
          {LEDGER_FILTERS.map((item) => (
            <button
              key={item}
              onClick={() => setFilterWithTransition(item)}
              className={`flex shrink-0 items-center gap-2 border px-3 py-1.5 text-[13px] transition-colors ${filter === item ? "border-ink bg-ink text-paper" : "border-rule text-ink-2 hover:border-ink"}`}
            >
              {item !== "All" && <Swatch category={item} />}
              {item}
            </button>
          ))}
        </div>
        <div className="mt-4">
          {groups.map(([day, items]) => (
            <section key={day} className="mt-5 first:mt-2">
              <div className="flex items-baseline justify-between border-b border-ink pb-1.5">
                <span className="font-serif text-[21px]">{day}</span>
                <span className="tnum font-mono text-[11px] text-ink-3">{formatSignedUsd(sumAmounts(items))}</span>
              </div>
              {items.map((transaction) => (
                <div key={transaction.id} style={{ viewTransitionName: `tx-${transaction.id}` }}>
                  <TransactionRow
                    transaction={transaction}
                    hideNote
                    active={transaction.id === selectedId}
                    onClick={() => setSelectedId(transaction.id)}
                  />
                </div>
              ))}
            </section>
          ))}
        </div>
      </div>

      <aside className="pb-16 lg:pb-0">
        <div className="sticky top-10 border border-ink bg-card">
          <div className="border-b border-ink p-5">
            <Kicker className="flex items-center gap-2">
              <Swatch category={selected.category} />
              {selected.category}
            </Kicker>
            <h2 className="mt-2 font-serif text-[30px] leading-none">{selected.merchant}</h2>
            <div className={`tnum mt-4 text-[40px] font-medium tracking-[-0.03em] ${selected.amount > 0 ? "text-cobalt" : ""}`}>
              {formatSignedUsd(selected.amount)}
            </div>
            <div className="mt-1 font-mono text-[11px] text-ink-3">
              {selected.day} · {selected.memo} · {selected.account}
            </div>
          </div>
          <div className="p-5">
            <div className="flex items-center gap-2">
              <SignalDot />
              <Kicker className="text-ink">Margin note</Kicker>
            </div>
            <p className="mt-2 font-serif text-[20px] leading-snug text-ink-2">
              {selected.note ?? "Nothing unusual. This looks like your normal pattern for this merchant."}
            </p>
            <div className="mt-5 grid grid-cols-2 gap-2 text-[13px]">
              <button className="border border-ink px-3 py-2 hover:bg-paper-2">Recategorize</button>
              <button className="border border-ink px-3 py-2 hover:bg-paper-2">Split</button>
              <button className="col-span-2 bg-ink px-3 py-2 text-paper">Ask about this</button>
            </div>
          </div>
        </div>
      </aside>
    </Page>
  );
}
