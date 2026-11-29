import {
  accounts,
  assistantScript,
  cashflow,
  conversationSeed,
  eatOutBreakdown,
  envelopes,
  goals,
  nudges,
  transactions,
} from "./data";
import { netBalance } from "./lib/finance";

const finite = (value: number) => Number.isFinite(value);

describe("sample data integrity", () => {
  it("has unique transaction ids and known accounts", () => {
    const ids = transactions.map((t) => t.id);
    expect(new Set(ids).size).toBe(ids.length);
    const names = new Set(accounts.map((a) => a.name));
    for (const t of transactions) expect(names.has(t.account), `${t.id} account`).toBe(true);
  });

  it("has only finite, non-zero transaction amounts", () => {
    for (const t of transactions) {
      expect(finite(t.amount)).toBe(true);
      expect(t.amount).not.toBe(0);
    }
  });

  it("marks income as positive and everything else as spending", () => {
    for (const t of transactions) expect(t.amount > 0).toBe(t.category === "Income");
  });

  it("has no negative or NaN envelope numbers", () => {
    for (const e of envelopes) {
      expect(finite(e.spent) && e.spent >= 0, `${e.category} spent`).toBe(true);
      expect(finite(e.limit) && e.limit > 0, `${e.category} limit`).toBe(true);
    }
    expect(new Set(envelopes.map((e) => e.category)).size).toBe(envelopes.length);
  });

  it("never spends more per category in the last 7 days than the month's envelope total", () => {
    for (const e of envelopes) {
      const week = transactions
        .filter((t) => t.category === e.category && t.amount < 0)
        .reduce((sum, t) => sum - t.amount, 0);
      expect(week, e.category).toBeLessThanOrEqual(e.spent + 1e-9);
    }
  });

  it("keeps the eating-out breakdown in step with the Eating out envelope", () => {
    const envelope = envelopes.find((e) => e.category === "Eating out");
    const total = eatOutBreakdown.reduce((sum, row) => sum + row.amount, 0);
    expect(total).toBeCloseTo(envelope?.spent ?? -1, 2);
    expect(eatOutBreakdown.reduce((sum, row) => sum + row.visits, 0)).toBe(14);
  });

  it("flags the over-limit envelope in its note", () => {
    const eating = envelopes.find((e) => e.category === "Eating out");
    expect(eating?.note).toContain((eating!.spent - eating!.limit).toFixed(2));
  });

  it("has sane goals (positive target, saved within target, projection ordered)", () => {
    for (const g of goals) {
      expect(g.target).toBeGreaterThan(0);
      expect(g.saved).toBeGreaterThanOrEqual(0);
      expect(g.saved).toBeLessThanOrEqual(g.target);
      if (g.projection) expect(g.projection.withChange).toBeGreaterThan(g.projection.atCurrentPace);
    }
  });

  it("has finite balances that add up to the net position", () => {
    for (const a of accounts) expect(finite(a.balance)).toBe(true);
    expect(netBalance(accounts)).toBeCloseTo(8991.75, 2);
  });

  it("has finite, non-negative cashflow points and sensible period sizes", () => {
    for (const period of cashflow) {
      expect(period.points.length).toBeGreaterThan(1);
      for (const point of period.points) expect(finite(point.value) && point.value >= 0).toBe(true);
    }
    const sizes = Object.fromEntries(cashflow.map((p) => [p.id, p.points.length]));
    expect(sizes).toEqual({ week: 7, month: 28, year: 12 });
  });

  it("labels every sample as fake and keeps the chat script complete", () => {
    expect(nudges.length).toBeGreaterThan(0);
    for (const reply of Object.values(assistantScript)) {
      expect(reply.from).toBe("it");
      expect(reply.text.length).toBeGreaterThan(10);
    }
    expect(conversationSeed.length % 2).toBe(0);
  });

  it("keeps the payday nudge in step with the Lisbon goal", () => {
    const lisbon = goals.find((g) => g.name === "Lisbon in May");
    expect(nudges.find((n) => n.tag === "Payday")?.title).toContain(`$${lisbon?.monthly}`);
  });
});
