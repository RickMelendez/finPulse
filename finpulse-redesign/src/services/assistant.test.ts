import type { ChatMessage } from "../types";
import { createScriptedAssistant, isAbortError, withFallback } from "./assistant";
import type { AssistantService } from "./types";

const script: Record<string, ChatMessage> = {
  "What can I cancel?": { from: "it", text: "Streamly." },
};
const fallback: ChatMessage = { from: "it", text: "No idea." };
const make = (delayMs = 100) => createScriptedAssistant({ script, fallback, seed: [], starterPrompts: ["hi"], delayMs });

async function answer(assistant: AssistantService, question: string) {
  const pending = assistant.reply(question);
  await vi.advanceTimersByTimeAsync(100);
  return pending;
}

describe("scripted assistant", () => {
  beforeEach(() => vi.useFakeTimers());

  it("answers a scripted question after the delay, not before", async () => {
    const pending = make().reply("What can I cancel?");
    const spy = vi.fn();
    void pending.then(spy);
    await vi.advanceTimersByTimeAsync(99);
    expect(spy).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(1);
    expect(await pending).toBe(script["What can I cancel?"]);
  });

  it("matches ignoring case and surrounding spaces", async () => {
    expect(await answer(make(), "  what CAN i cancel?  ")).toBe(script["What can I cancel?"]);
  });

  it("falls back for unknown and empty questions", async () => {
    expect(await answer(make(), "Will it rain?")).toBe(fallback);
    expect(await answer(make(), "")).toBe(fallback);
  });

  it.each(["constructor", "__proto__", "toString", "hasOwnProperty", "valueOf"])(
    "treats %j as an unknown question (regression: used to return an Object.prototype member)",
    async (question) => {
      expect(await answer(make(), question)).toBe(fallback);
    },
  );

  it("exposes suggestions, starter prompts and the seed", () => {
    const assistant = make();
    expect(assistant.getSuggestions()).toEqual(["What can I cancel?"]);
    expect(assistant.getStarterPrompts()).toEqual(["hi"]);
    expect(assistant.getSeedConversation()).toEqual([]);
  });

  it("rejects with an AbortError and clears its timer when aborted", async () => {
    const controller = new AbortController();
    const pending = make().reply("What can I cancel?", { signal: controller.signal });
    expect(vi.getTimerCount()).toBe(1);
    controller.abort();
    await expect(pending).rejects.toSatisfy(isAbortError);
    expect(vi.getTimerCount()).toBe(0);
  });

  it("rejects right away when the signal is already aborted", async () => {
    const controller = new AbortController();
    controller.abort();
    await expect(make().reply("x", { signal: controller.signal })).rejects.toSatisfy(isAbortError);
    expect(vi.getTimerCount()).toBe(0);
  });
});

describe("withFallback", () => {
  const backup = make(0);
  const failing: AssistantService = { ...make(0), reply: () => Promise.reject(new Error("offline")) };

  beforeEach(() => vi.useFakeTimers());

  it("uses the backup when the primary fails", async () => {
    const reply = withFallback(failing, backup).reply("What can I cancel?");
    await vi.advanceTimersByTimeAsync(0);
    expect(await reply).toBe(script["What can I cancel?"]);
  });

  it("does not hide an abort", async () => {
    const aborting: AssistantService = {
      ...failing,
      reply: () => Promise.reject(new DOMException("Aborted", "AbortError")),
    };
    await expect(withFallback(aborting, backup).reply("x")).rejects.toSatisfy(isAbortError);
  });
});
