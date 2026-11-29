import { act, fireEvent, render, screen } from "@testing-library/react";
import { createScriptedAssistant } from "../services/assistant";
import { ServicesProvider } from "../services/context";
import type { AssistantService } from "../services/types";
import { useFakeClock } from "../test/setup";
import Ask from "./Ask";

const input = () => screen.getByRole("textbox", { name: "Ask about your money" });
const type = (text: string) => fireEvent.change(input(), { target: { value: text } });
const submit = () => fireEvent.submit(input().closest("form")!);
const wait = (ms: number) => act(() => vi.advanceTimersByTimeAsync(ms));

describe("Ask", () => {
  beforeEach(() => {
    useFakeClock();
    vi.mocked(Element.prototype.scrollIntoView).mockClear();
  });

  it("opens with the seeded conversation, its charts and the sidebar facts", () => {
    render(<Ask />);
    expect(screen.getByRole("heading", { name: "What's on your mind, Sam?" })).toBeInTheDocument();
    expect(screen.getByText("Where did eating out go wrong this month?")).toBeInTheDocument();
    expect(screen.getByText("$241.30 / $220")).toBeInTheDocument();
    expect(screen.getByText("saved so far $1,340")).toBeInTheDocument();
    expect(screen.getByText("with the change $2,520")).toBeInTheDocument();
    expect(screen.getByText("What I can see")).toBeInTheDocument();
  });

  it("answers a suggested question after the thinking state", async () => {
    render(<Ask />);
    fireEvent.click(screen.getByRole("button", { name: "What can I cancel?" }));
    expect(screen.getByText("What can I cancel?", { selector: "div" })).toBeInTheDocument();
    expect(screen.getByText(/reading your ledger/)).toBeInTheDocument();
    await wait(1100);
    expect(screen.queryByText(/reading your ledger/)).not.toBeInTheDocument();
    expect(screen.getByText(/Streamly is the clear one/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Show me how to cancel" })).toBeInTheDocument();
  });

  it("answers every suggested question without crashing", async () => {
    render(<Ask />);
    for (const name of ["Why was the 13th so high?", "What can I cancel?", "Plan my December"]) {
      fireEvent.click(screen.getByRole("button", { name }));
      await wait(1100);
    }
    expect(screen.getByText(/annual car insurance, \$186/)).toBeInTheDocument();
    expect(screen.getByText(/\$300 gift envelope/)).toBeInTheDocument();
  });

  it("gives a graceful fallback for an unknown free-text question and clears the input", async () => {
    render(<Ask />);
    type("What's the weather on Mars?");
    submit();
    expect(input()).toHaveValue("");
    await wait(1100);
    expect(screen.getByText(/I only know a few questions/)).toBeInTheDocument();
  });

  it.each(["constructor", "__proto__", "toString"])(
    "does not crash on the free-text question %j (regression)",
    async (question) => {
      render(<Ask />);
      type(question);
      submit();
      await wait(1100);
      expect(screen.getByText(/I only know a few questions/)).toBeInTheDocument();
    },
  );

  it("ignores blank input and keeps the draft", () => {
    render(<Ask />);
    type("   ");
    submit();
    expect(screen.queryByText(/reading your ledger/)).not.toBeInTheDocument();
    expect(input()).toHaveValue("   ");
  });

  it("ignores a second question while one is pending", async () => {
    render(<Ask />);
    fireEvent.click(screen.getByRole("button", { name: "What can I cancel?" }));
    type("Plan my December");
    submit();
    expect(input()).toHaveValue("Plan my December");
    await wait(1100);
    expect(screen.queryByText(/\$300 gift envelope/)).not.toBeInTheDocument();
  });

  it("scrolls to the new reply only after the user adds to the thread", async () => {
    render(<Ask />);
    expect(Element.prototype.scrollIntoView).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Plan my December" }));
    await wait(1100);
    expect(Element.prototype.scrollIntoView).toHaveBeenCalled();
  });

  it("cancels the pending reply when the screen unmounts (no leaked timer)", async () => {
    const { unmount } = render(<Ask />);
    fireEvent.click(screen.getByRole("button", { name: "What can I cancel?" }));
    expect(vi.getTimerCount()).toBeGreaterThan(0);
    unmount();
    expect(vi.getTimerCount()).toBe(0);
    await wait(2000); // nothing should throw or update state after unmount
  });

  it("shows a soft error, then recovers, when the assistant fails", async () => {
    const base = createScriptedAssistant({ delayMs: 0 });
    let failNext = true;
    const flaky: AssistantService = {
      ...base,
      reply: (question, options) =>
        failNext ? ((failNext = false), Promise.reject(new Error("offline"))) : base.reply(question, options),
    };
    render(
      <ServicesProvider services={{ assistant: flaky }}>
        <Ask />
      </ServicesProvider>,
    );
    fireEvent.click(screen.getByRole("button", { name: "What can I cancel?" }));
    await wait(0);
    expect(screen.getByText(/couldn't reach the assistant/)).toBeInTheDocument();
    expect(screen.queryByText(/reading your ledger/)).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "What can I cancel?" }));
    await wait(0);
    expect(screen.getByText(/Streamly is the clear one/)).toBeInTheDocument();
  });
});
