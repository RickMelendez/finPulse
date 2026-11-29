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
} from "../types";

/**
 * Read access to the user's money. Sync on purpose: the sample reads fixtures.
 * shortcut: a real API needs async + loading/error states in the screens, add them when one exists.
 */
export interface FinanceRepository {
  getUser(): { first: string; last: string; household: string };
  getAccounts(): Account[];
  getTransactions(): Transaction[];
  getEnvelopes(): Envelope[];
  getGoals(): Goal[];
  getNudges(): Nudge[];
  getCashflow(): CashflowPeriod[];
  getEatOutBreakdown(): MerchantTotal[];
  getAssistantPanel(): { facts: AskFact[]; memories: string[] };
}

export type ReplyOptions = { signal?: AbortSignal };

/** The money copilot. Swap the scripted one for a model-backed one without touching the UI. */
export interface AssistantService {
  getSeedConversation(): ChatMessage[];
  getSuggestions(): string[];
  getStarterPrompts(): string[];
  /** Rejects with an AbortError when `signal` aborts. Other rejections are shown as a soft error. */
  reply(question: string, options?: ReplyOptions): Promise<ChatMessage>;
}

export type Services = { repository: FinanceRepository; assistant: AssistantService };
