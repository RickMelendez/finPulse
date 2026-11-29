import { fireEvent, render, screen, within } from "@testing-library/react";
import App from "./App";

const rail = () => within(screen.getAllByRole("navigation", { name: "Main" })[0]!);
const tabBar = () => within(screen.getAllByRole("navigation", { name: "Main" })[1]!);
const h1 = () => screen.getByRole("heading", { level: 1 }).textContent;

describe("App", () => {
  it.each([
    ["#/home", "Good afternoon, Sam."],
    ["#/ask", "What's on your mind, Sam?"],
    ["#/ledger", "Every dollar, in order."],
    ["#/plans", "Where it's meant to go."],
  ])("renders the screen for %s", (hash, heading) => {
    location.hash = hash;
    render(<App />);
    expect(h1()).toBe(heading);
  });

  it("falls back to home for an empty or unknown hash", () => {
    location.hash = "#/does-not-exist";
    render(<App />);
    expect(h1()).toBe("Good afternoon, Sam.");
  });

  it("navigates with the desktop rail and marks the current page", () => {
    render(<App />);
    fireEvent.click(rail().getByRole("button", { name: /Ledger/ }));
    expect(h1()).toBe("Every dollar, in order.");
    expect(location.hash).toBe("#/ledger");
    expect(rail().getByRole("button", { name: /Ledger/ })).toHaveAttribute("aria-current", "page");
    expect(rail().getByRole("button", { name: /For you/ })).not.toHaveAttribute("aria-current");
  });

  it("navigates with the mobile tab bar in its own order, Ask raised in the middle", () => {
    render(<App />);
    expect(tabBar().getAllByRole("button").map((b) => b.textContent)).toEqual(["For you", "Ledger", "Ask", "Plans"]);
    fireEvent.click(tabBar().getByRole("button", { name: "Ask" }));
    expect(h1()).toBe("What's on your mind, Sam?");
    fireEvent.click(tabBar().getByRole("button", { name: "Plans" }));
    expect(h1()).toBe("Where it's meant to go.");
  });

  it("shows the Ask badge from the route table on the rail", () => {
    render(<App />);
    expect(rail().getByText("3 new")).toBeInTheDocument();
  });

  it("follows the browser back/forward (hashchange)", () => {
    render(<App />);
    fireEvent.click(rail().getByRole("button", { name: /Plans/ }));
    location.hash = "#/ask";
    fireEvent(window, new HashChangeEvent("hashchange"));
    expect(h1()).toBe("What's on your mind, Sam?");
  });

  it("labels the sample data on both the rail and the mobile header", () => {
    render(<App />);
    expect(screen.getByText(/SAMPLE DATA\. Every name/)).toBeInTheDocument();
    expect(screen.getByText("Sample data")).toBeInTheDocument();
  });

  it("renders the Home money figures from the sample data", () => {
    render(<App />);
    expect(screen.getByText("Everyday checking")).toBeInTheDocument();
    expect(screen.getByText("-$612.47")).toBeInTheDocument();
    expect(screen.getByText("Worth a look")).toBeInTheDocument();
    expect(screen.getByText("3 notes")).toBeInTheDocument();
    expect(screen.getByRole("tablist")).toBeInTheDocument(); // the 21st chart's period tabs
  });
});
