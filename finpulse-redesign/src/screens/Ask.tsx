import { useEffect, useRef, useState } from "react";
import { UpIcon } from "../components/Icons";
import { Page, PageHeader } from "../components/ui";
import { useAssistantChat } from "../hooks/useAssistantChat";
import { useAssistant, useRepository } from "../services/context";
import { AskSidebar, ChatForm, MessageBubble, SuggestionChips, ThinkingIndicator } from "./ask-parts";

export default function Ask() {
  const { messages, isThinking, send, seedLength } = useAssistantChat();
  const suggestions = useAssistant().getSuggestions();
  const user = useRepository().getUser();
  const [draft, setDraft] = useState("");
  const threadEnd = useRef<HTMLDivElement>(null);

  // Stay at the top for the seed conversation; follow the thread once the user adds to it.
  useEffect(() => {
    if (messages.length > seedLength) {
      threadEnd.current?.scrollIntoView?.({ behavior: "smooth", block: "end" });
    }
  }, [messages, isThinking, seedLength]);

  const submit = (question: string) => {
    if (send(question)) setDraft("");
  };

  return (
    <Page className="grid gap-10 lg:grid-cols-[1fr_280px]">
      <div className="min-w-0">
        <PageHeader
          kicker="Ask · a conversation about your money"
          title={`What's on your mind, ${user.first}?`}
          className="border-b border-ink pb-4"
        />
        <div className="mt-8 flex flex-col gap-8">
          {messages.map((message, index) => (
            <MessageBubble key={index} message={message} index={index} />
          ))}
          {isThinking && <ThinkingIndicator />}
          <div ref={threadEnd} />
        </div>

        <div className="sticky bottom-[76px] z-10 mt-10 bg-paper pt-3 pb-4 lg:bottom-0 lg:pb-8">
          <SuggestionChips questions={suggestions} onPick={submit} />
          <ChatForm draft={draft} onDraftChange={setDraft} onSubmit={() => submit(draft)} sendLabel={<UpIcon className="size-4" />} />
        </div>
      </div>

      <AskSidebar />
    </Page>
  );
}
