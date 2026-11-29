import type { Account, Envelope, Goal, Transaction } from "../types";

const sum = (values: number[]) => values.reduce((total, value) => total + value, 0);

export const netBalance = (accounts: Account[]) => sum(accounts.map((account) => account.balance));
export const absoluteBalance = (accounts: Account[]) =>
  sum(accounts.map((account) => Math.abs(account.balance)));
export const totalSpent = (envelopes: Envelope[]) => sum(envelopes.map((envelope) => envelope.spent));
export const totalPlanned = (envelopes: Envelope[]) => sum(envelopes.map((envelope) => envelope.limit));
export const remaining = (envelope: Envelope) => envelope.limit - envelope.spent;

/** Share of `whole` that `part` fills, always in 0..1 (NaN and zero-size wholes become 0 or 1). */
export function fillRatio(part: number, whole: number): number {
  if (!(whole > 0)) return part > 0 ? 1 : 0;
  const ratio = part / whole;
  return Number.isNaN(ratio) ? 0 : Math.min(1, Math.max(0, ratio));
}

export const goalRatio = (goal: Goal) => fillRatio(goal.saved, goal.target);
/** Whole-number percent saved. Can pass 100 (the label may say 120%); the ring clamps via goalRatio. */
export const goalPercent = (goal: Goal) => (goal.target > 0 ? Math.round((goal.saved / goal.target) * 100) : 0);

/** Envelopes shown on Home: variable spending only, rent and other fixed bills are skipped. */
export const previewEnvelopes = (envelopes: Envelope[], count: number) =>
  envelopes.filter((envelope) => !envelope.fixed).slice(0, count);

export function groupByDay(transactions: Transaction[]): [string, Transaction[]][] {
  const groups = new Map<string, Transaction[]>();
  for (const transaction of transactions) {
    const group = groups.get(transaction.day);
    if (group) group.push(transaction);
    else groups.set(transaction.day, [transaction]);
  }
  return [...groups.entries()];
}
