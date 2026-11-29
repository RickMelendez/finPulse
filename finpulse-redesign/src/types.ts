export type Route = "home" | "ask" | "ledger" | "plans";
export type GoTo = (route: Route) => void;

export type Category =
  | "Groceries"
  | "Eating out"
  | "Transport"
  | "Home"
  | "Fun"
  | "Subscriptions"
  | "Income"
  | "Health";

export type Account = {
  name: string;
  bank: string;
  balance: number;
  color: string;
};

export type Envelope = {
  category: Category;
  spent: number;
  limit: number;
  note?: string;
  /** Fixed bills (rent) are hidden from the Home preview. */
  fixed?: boolean;
};

export type Goal = {
  name: string;
  saved: number;
  target: number;
  by: string;
  monthly: number;
  /** Where the goal lands at its deadline: at the current pace vs. with the suggested change. */
  projection?: { atCurrentPace: number; withChange: number };
};

export type Transaction = {
  id: string;
  day: string;
  merchant: string;
  memo: string;
  category: Category;
  amount: number;
  account: string;
  note?: string;
};

export type Nudge = {
  tag: string;
  title: string;
  body: string;
  action: string;
};

export type ChatMessage = {
  from: "me" | "it";
  text: string;
  viz?: "eatout" | "lisbon";
  sources?: string;
  actions?: string[];
};

export type CashflowPoint = { label: string; value: number };

export type CashflowPeriod = {
  id: string;
  label: string;
  points: CashflowPoint[];
  total?: number;
  change?: number;
  comparisonLabel?: string;
};

export type MerchantTotal = { merchant: string; amount: number; visits: number };
export type AskFact = { label: string; value: string; accent?: boolean };
