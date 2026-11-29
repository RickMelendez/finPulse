import {
  accounts,
  askFacts,
  cashflow,
  eatOutBreakdown,
  envelopes,
  goals,
  nudges,
  rememberedNotes,
  transactions,
  user,
} from "../data";
import type { FinanceRepository } from "./types";

export const sampleRepository: FinanceRepository = {
  getUser: () => user,
  getAccounts: () => accounts,
  getTransactions: () => transactions,
  getEnvelopes: () => envelopes,
  getGoals: () => goals,
  getNudges: () => nudges,
  getCashflow: () => cashflow,
  getEatOutBreakdown: () => eatOutBreakdown,
  getAssistantPanel: () => ({ facts: askFacts, memories: rememberedNotes }),
};
