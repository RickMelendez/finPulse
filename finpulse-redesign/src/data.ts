// ALL DATA IN THIS FILE IS INVENTED SAMPLE DATA. Not a real person, account or bank.
import type {
  Account,
  AskFact,
  CashflowPeriod,
  ChatMessage,
  Envelope,
  Goal,
  MerchantTotal,
  Nudge,
  Transaction,
} from "./types";

export const user = { first: "Sam", last: "Rivera", household: "Sample household" };

export const accounts: Account[] = [
  { name: "Everyday checking", bank: "Sample Bank ··4410", balance: 3184.22, color: "var(--color-ink)" },
  { name: "Rainy-day savings", bank: "Sample Bank ··9031", balance: 6420.0, color: "var(--color-cobalt)" },
  { name: "Travel card", bank: "Sample Card ··7718", balance: -612.47, color: "var(--color-persimmon)" },
];

const days = (values: number[], start: number, month: string) =>
  values.map((value, index) => ({ label: `${month} ${start + index}`, value }));

export const cashflow: CashflowPeriod[] = [
  {
    id: "week",
    label: "Week",
    points: [
      { label: "Sun 22", value: 46 },
      { label: "Mon 23", value: 31 },
      { label: "Tue 24", value: 88 },
      { label: "Wed 25", value: 24 },
      { label: "Thu 26", value: 152 },
      { label: "Fri 27", value: 63 },
      { label: "Sat 28", value: 38 },
    ],
    change: -11.6,
    comparisonLabel: "vs last week",
  },
  {
    id: "month",
    label: "Month",
    points: days(
      [62, 18, 40, 95, 22, 71, 140, 33, 28, 54, 61, 19, 210, 44, 37, 58, 26, 90, 48, 31, 77, 46, 31, 88, 24, 152, 63, 38],
      1,
      "Nov",
    ),
    change: -9.2,
    comparisonLabel: "vs October",
  },
  {
    id: "year",
    label: "Year",
    points: [
      { label: "Dec", value: 2410 },
      { label: "Jan", value: 1980 },
      { label: "Feb", value: 1870 },
      { label: "Mar", value: 2120 },
      { label: "Apr", value: 2050 },
      { label: "May", value: 2890 },
      { label: "Jun", value: 2240 },
      { label: "Jul", value: 2310 },
      { label: "Aug", value: 2180 },
      { label: "Sep", value: 1990 },
      { label: "Oct", value: 2006 },
      { label: "Nov", value: 1776 },
    ],
    change: 3.1,
    comparisonLabel: "vs last year",
  },
];

export const envelopes: Envelope[] = [
  { category: "Home", spent: 1150, limit: 1150, note: "Rent paid on the 1st", fixed: true },
  { category: "Groceries", spent: 284.6, limit: 420 },
  { category: "Eating out", spent: 241.3, limit: 220, note: "Over by $21.30" },
  { category: "Transport", spent: 96.4, limit: 160 },
  { category: "Fun", spent: 72.0, limit: 150 },
  { category: "Subscriptions", spent: 58.95, limit: 60, note: "2 overlap — see note" },
];

export const goals: Goal[] = [
  { name: "Lisbon in May", saved: 1340, target: 2400, by: "May 2027", monthly: 212, projection: { atCurrentPace: 2310, withChange: 2520 } },
  { name: "New laptop", saved: 610, target: 1600, by: "Mar 2027", monthly: 250 },
  { name: "Six-month cushion", saved: 6420, target: 9000, by: "Dec 2027", monthly: 215 },
];

export const transactions: Transaction[] = [
  { id: "t1", day: "Today · Sat 28", merchant: "Lolita's Taqueria", memo: "Card · 1:12 PM", category: "Eating out", amount: -23.4, account: "Travel card", note: "9th visit since Oct 3. Your most-visited place this fall." },
  { id: "t2", day: "Today · Sat 28", merchant: "Pueblo Supermarket", memo: "Card · 10:40 AM", category: "Groceries", amount: -14.62, account: "Everyday checking" },
  { id: "t3", day: "Yesterday · Fri 27", merchant: "Sample Payroll Inc.", memo: "Direct deposit", category: "Income", amount: 2140.0, account: "Everyday checking" },
  { id: "t4", day: "Yesterday · Fri 27", merchant: "Metro Bus Card", memo: "Reload", category: "Transport", amount: -20.0, account: "Everyday checking" },
  { id: "t5", day: "Yesterday · Fri 27", merchant: "Corner Café No. 9", memo: "Card · 8:05 AM", category: "Eating out", amount: -6.75, account: "Travel card" },
  { id: "t6", day: "Thu 26", merchant: "Hardware & Paint Co.", memo: "Card", category: "Home", amount: -86.1, account: "Everyday checking", note: "Bigger than usual for you here (avg $22). Flagged as one-off." },
  { id: "t7", day: "Thu 26", merchant: "Streamly", memo: "Monthly plan", category: "Subscriptions", amount: -10.99, account: "Travel card", note: "Overlaps with the music in your Bundle One plan." },
  { id: "t8", day: "Thu 26", merchant: "Bundle One", memo: "Family plan", category: "Subscriptions", amount: -25.95, account: "Travel card" },
  { id: "t9", day: "Wed 25", merchant: "Pueblo Supermarket", memo: "Card", category: "Groceries", amount: -61.08, account: "Everyday checking" },
  { id: "t10", day: "Wed 25", merchant: "Cine Sample 8", memo: "2 tickets", category: "Fun", amount: -24.0, account: "Travel card" },
  { id: "t11", day: "Tue 24", merchant: "Farmacia Demo", memo: "Card", category: "Health", amount: -18.35, account: "Everyday checking" },
  { id: "t12", day: "Tue 24", merchant: "Lolita's Taqueria", memo: "Card · 7:48 PM", category: "Eating out", amount: -31.2, account: "Travel card" },
];

export const nudges: Nudge[] = [
  { tag: "Overlap", title: "You pay for music twice.", body: "Streamly ($10.99) and Bundle One both include music. Dropping one saves about $132 a year.", action: "Show both" },
  { tag: "Pace", title: "Eating out crossed its envelope on the 26th.", body: "$21.30 over with 2 days left. Groceries has $135 spare if you want to move some.", action: "Move $25" },
  { tag: "Payday", title: "Payday landed. $212 can go to Lisbon.", body: "That keeps May on track and leaves $1,928 for December.", action: "Set aside" },
];

export const homePromptLinks = ["Why was the 13th so high?", "Can I afford Lisbon?"];

export const conversationSeed: ChatMessage[] = [
  { from: "me", text: "Where did eating out go wrong this month?" },
  {
    from: "it",
    viz: "eatout",
    sources: "14 transactions · Nov 1–28",
    text: "It didn't go wrong so much as drift. You've had 14 meals out, and Lolita's Taqueria is 9 of them, $112 in total. Weekday lunches are the pattern: 7 of the 9 were between noon and 1:30.",
    actions: ["Set a $40 Lolita's cap", "Remind me at 11:45 on weekdays"],
  },
  { from: "me", text: "If I keep this up, does Lisbon still happen?" },
  {
    from: "it",
    viz: "lisbon",
    sources: "Goal · Lisbon in May · 6 deposits",
    text: "Yes, but only just. At this pace you'd land at $2,310 by May 1, about $90 short. Moving $212 today (payday) and trimming lunches out by two a week closes the gap with a month to spare.",
    actions: ["Move $212 to Lisbon"],
  },
];

// shortcut: replies are a fixed script matched on the trimmed, lower-cased question, replace when FinPulse has a real model
export const assistantScript: Record<string, ChatMessage> = {
  "Why was the 13th so high?": {
    from: "it",
    sources: "1 transaction · Nov 13",
    text: "That's the annual car insurance, $186, paid from checking. It happens every November, so I've marked it as a yearly bill and taken it out of your daily average.",
  },
  "What can I cancel?": {
    from: "it",
    sources: "6 subscriptions",
    text: "Streamly is the clear one. Its music overlaps with Bundle One, which you use every day. Cancelling saves $10.99 a month, or about $132 a year. Everything else gets used at least weekly.",
    actions: ["Show me how to cancel"],
  },
  "Plan my December": {
    from: "it",
    sources: "Last 3 Decembers · sample",
    text: "December usually runs about 30% over your normal month, mostly gifts and eating out. I'd suggest a $300 gift envelope and keeping eating out at $220. That still leaves $212 for Lisbon.",
    actions: ["Create December plan"],
  },
};

export const assistantFallbackReply: ChatMessage = {
  from: "it",
  sources: "sample data",
  text: "This is a sample, so I only know a few questions. Try one of the suggestions below.",
};

export const eatOutBreakdown: MerchantTotal[] = [
  { merchant: "Lolita's Taqueria", amount: 112.4, visits: 9 },
  { merchant: "Corner Café No. 9", amount: 41.25, visits: 3 },
  { merchant: "Noodle Bar Sample", amount: 52.1, visits: 1 },
  { merchant: "Pizza Demo", amount: 35.55, visits: 1 },
];

export const askFacts: AskFact[] = [
  { label: "Accounts", value: "3" },
  { label: "Transactions", value: "1,284" },
  { label: "History", value: "14 months" },
  { label: "Can move money", value: "Only if you tap", accent: true },
];

export const rememberedNotes: string[] = [
  "“Lisbon in May matters more than eating out.”",
  "“Rent is fixed. Don't flag it.”",
  "“Paid on the 27th of every month.”",
];
