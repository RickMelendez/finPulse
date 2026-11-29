import { render, screen, within } from "@testing-library/react";
import { ServicesProvider } from "../services/context";
import { repositoryWith } from "../test/fakes";
import Plans from "./Plans";

describe("Plans", () => {
  it("renders every envelope and goal from the sample data", () => {
    render(<Plans />);
    expect(screen.getByRole("heading", { name: "Where it's meant to go." })).toBeInTheDocument();
    for (const name of ["Home", "Groceries", "Eating out", "Transport", "Fun", "Subscriptions"]) {
      expect(screen.getAllByText(name).length).toBeGreaterThan(0);
    }
    for (const goal of ["Lisbon in May", "New laptop", "Six-month cushion"]) {
      expect(screen.getByText(goal)).toBeInTheDocument();
    }
  });

  it("says how far over an overspent envelope is, and how much is left on the others", () => {
    render(<Plans />);
    expect(screen.getByText("$21.30 over")).toBeInTheDocument();
    expect(screen.getByText("$135 left")).toBeInTheDocument();
  });

  it("clamps bars and rings for over-100% and zero-size values", () => {
    const repository = repositoryWith({
      getEnvelopes: () => [
        { category: "Fun", spent: 500, limit: 100 },
        { category: "Health", spent: 0, limit: 0 },
      ],
      getGoals: () => [
        { name: "Overfunded", saved: 300, target: 100, by: "soon", monthly: 1 },
        { name: "No target", saved: 5, target: 0, by: "never", monthly: 1 },
      ],
    });
    const { container } = render(
      <ServicesProvider services={{ repository }}>
        <Plans />
      </ServicesProvider>,
    );
    const widths = [...container.querySelectorAll<HTMLElement>(".grow-x")].map((el) => el.style.width);
    expect(widths).toEqual(["100%", "0%"]);
    const offsets = [...container.querySelectorAll("circle[stroke-dashoffset]")].map((c) =>
      Number(c.getAttribute("stroke-dashoffset")),
    );
    expect(offsets.every((offset) => Number.isFinite(offset) && offset >= 0)).toBe(true);
    expect(within(container).getByText("300%")).toBeInTheDocument();
    expect(within(container).getByText("0%", { selector: "span.absolute" })).toBeInTheDocument();
    expect(container.textContent).not.toMatch(/NaN|Infinity/);
  });
});
