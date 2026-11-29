import { useCallback, useEffect, useRef, useState } from "react";
import { CHAT_ERROR_TEXT } from "../config";
import { isAbortError } from "../services/assistant";
import { useAssistant } from "../services/context";
import type { ChatMessage } from "../types";

const ERROR_REPLY: ChatMessage = { from: "it", text: CHAT_ERROR_TEXT };

export function useAssistantChat() {
  const assistant = useAssistant();
  const [messages, setMessages] = useState<ChatMessage[]>(() => assistant.getSeedConversation());
  const [isThinking, setIsThinking] = useState(false);
  const inFlight = useRef<AbortController | null>(null);

  // Leaving the screen cancels the pending reply (and the assistant's timer or request).
  useEffect(() => () => inFlight.current?.abort(), []);

  /** Returns true when the question was accepted (so the caller can clear its input). */
  const send = useCallback(
    (raw: string): boolean => {
      const question = raw.trim();
      if (!question || inFlight.current) return false;
      const controller = new AbortController();
      inFlight.current = controller;
      setMessages((current) => [...current, { from: "me", text: question }]);
      setIsThinking(true);
      assistant
        .reply(question, { signal: controller.signal })
        .then((reply) => reply, (error: unknown) => (isAbortError(error) ? null : ERROR_REPLY))
        .then((reply) => {
          if (controller.signal.aborted) return;
          inFlight.current = null;
          setIsThinking(false);
          if (reply) setMessages((current) => [...current, reply]);
        });
      return true;
    },
    [assistant],
  );

  return { messages, isThinking, send, seedLength: assistant.getSeedConversation().length };
}
