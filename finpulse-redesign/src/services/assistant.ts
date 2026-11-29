import { MOTION } from "../config";
import { assistantFallbackReply, assistantScript, conversationSeed, homePromptLinks } from "../data";
import type { ChatMessage } from "../types";
import type { AssistantService, ReplyOptions } from "./types";

export const isAbortError = (error: unknown) => error instanceof DOMException && error.name === "AbortError";

const normalize = (question: string) => question.trim().toLowerCase();

type ScriptedOptions = {
  script?: Record<string, ChatMessage>;
  fallback?: ChatMessage;
  seed?: ChatMessage[];
  starterPrompts?: string[];
  delayMs?: number;
};

/**
 * Answers from a fixed script after a short delay. Lookups go through a Map so inputs like
 * "constructor" or "__proto__" can never hit Object.prototype.
 */
export function createScriptedAssistant({
  script = assistantScript,
  fallback = assistantFallbackReply,
  seed = conversationSeed,
  starterPrompts = homePromptLinks,
  delayMs = MOTION.assistantReplyMs,
}: ScriptedOptions = {}): AssistantService {
  const answers = new Map(Object.entries(script).map(([question, answer]) => [normalize(question), answer]));
  return {
    getSeedConversation: () => seed,
    getSuggestions: () => Object.keys(script),
    getStarterPrompts: () => starterPrompts,
    reply: (question, { signal }: ReplyOptions = {}) =>
      new Promise<ChatMessage>((resolve, reject) => {
        const abort = () => reject(new DOMException("Aborted", "AbortError"));
        if (signal?.aborted) return abort();
        const timer = setTimeout(() => {
          signal?.removeEventListener("abort", onAbort);
          resolve(answers.get(normalize(question)) ?? fallback);
        }, delayMs);
        const onAbort = () => {
          clearTimeout(timer);
          abort();
        };
        signal?.addEventListener("abort", onAbort, { once: true });
      }),
  };
}

/** Use `primary` (a real backend later); if it fails for any reason except abort, ask `backup`. */
export function withFallback(primary: AssistantService, backup: AssistantService): AssistantService {
  return {
    ...primary,
    reply: async (question, options) => {
      try {
        return await primary.reply(question, options);
      } catch (error) {
        if (isAbortError(error)) throw error;
        return backup.reply(question, options);
      }
    },
  };
}
