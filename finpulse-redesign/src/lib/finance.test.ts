import type { Envelope, Transaction } from "../types";
import { fillRatio, goalPercent, goalRatio, groupByDay, netBalance, previewEnvelopes, remaining } from "./finance";

describe("fillRatio", () => {
  it.each([
    [50, 100, 0.5],
    [100, 100, 1],
    [300, 100, 1], // over the limit clamps to 100%
    [0, 100, 0],
    [-5, 100, 0],
    [0, 0, 0], // regression: 0/0 used to give NaN%
    [5, 0, 1],
    [5, -1, 1],
  ])("fillRatio(%s, %s) = %s", (part, whole, expected) => {
    expect(fillRatio(part, whole)).toBe(expected);
  });

  it("never returns NaN", () => {
    expect(Number.isNaN(fillRatio(Number.NaN, 10))).toBe(false);
  });
});

describe("goals", () => {
  const base = { name: "g", by: "x", monthly: 1 };
  it("clamps the ring ratio but not the label percent", () => {
    const over = { ...base, saved: 120, target: 100 };
    expect(goalRatio(over)).toBe(1);
    expect(goalPercent(over)).toBe(120);
  });
  it("handles a zero target without NaN or Infinity", () => {
    const zero = { ...base, saved: 10, target: 0 };
    expect(goalRatio(zero)).toBe(1);
    expect(goalPercent(zero)).toBe(0);
  });
});

describe("envelope helpers", () => {
  const envelopes: Envelope[] = [
    { category: "Home", spent: 100, limit: 100, fixed: true },
    { category: "Groceries", spent: 10, limit: 50 },
    { category: "Fun", spent: 5, limit: 20 },
  ];
  it("remaining is negative when over the limit", () => {
    expect(remaining({ category: "Fun", spent: 30, limit: 20 })).toBe(-10);
  });
  it("previewEnvelopes skips fixed bills and respects the count", () => {
    expect(previewEnvelopes(envelopes, 5).map((e) => e.category)).toEqual(["Groceries", "Fun"]);
    expect(previewEnvelopes(envelopes, 1).map((e) => e.category)).toEqual(["Groceries"]);
  });
  it("netBalance adds debts as negatives", () => {
    const accounts = [
      { name: "a", bank: "", balance: 10, color: "" },
      { name: "b", bank: "", balance: -4, color: "" },
    ];
    expect(netBalance(accounts)).toBe(6);
  });
});

describe("groupByDay", () => {
  const tx = (id: string, day: string): Transaction => ({
    id,
    day,
    merchant: id,
    memo: "",
    category: "Fun",
    amount: -1,
    account: "a",
  });
  it("keeps first-seen day order and groups rows", () => {
    const groups = groupByDay([tx("1", "Mon"), tx("2", "Tue"), tx("3", "Mon")]);
    expect(groups.map(([day, rows]) => [day, rows.map((r) => r.id)])).toEqual([
      ["Mon", ["1", "3"]],
      ["Tue", ["2"]],
    ]);
  });
  it("returns no groups for no transactions", () => expect(groupByDay([])).toEqual([]));
});
