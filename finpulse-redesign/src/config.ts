import type { Category } from "./types";

/** Timings in ms. Keep animation numbers here, not scattered through components. */
export const MOTION = {
  counterMs: 1400,
  assistantReplyMs: 1100,
  nudgeStaggerStartMs: 150,
  nudgeStaggerStepMs: 90,
  bubbleStaggerStepMs: 60,
  barStaggerStepMs: 80,
} as const;

export const LAYOUT = {
  spendingChartHeight: 232,
  homePreviewEnvelopes: 4,
  homeRecentTransactions: 5,
} as const;

export const LEDGER_FILTERS: ("All" | Category)[] = [
  "All",
  "Eating out",
  "Groceries",
  "Subscriptions",
  "Home",
  "Income",
];

export const CHAT_ERROR_TEXT = "I couldn't reach the assistant just now. Try again in a moment.";
