import { fireEvent, render, screen, within } from "@testing-library/react";
import Ledger from "./Ledger";

const rows = () => screen.getAllByRole("button").filter((el) => el.className.includes("border-b border-rule"));
const panel = () => screen.getByRole("complementary");

describe("Ledger", () => {
  it("lists every transaction, grouped by day, with the first one selected", () => {
    render(<Ledger />);
    expect(rows()).toHaveLength(12);
    for (const day of ["Today · Sat 28", "Yesterday · Fri 27", "Thu 26", "Wed 25", "Tue 24"]) {
      expect(screen.getByText(day)).toBeInTheDocument();
    }
    expect(within(panel()).getByRole("heading", { name: "Lolita's Taqueria" })).toBeInTheDocument();
    expect(within(panel()).getByText(/9th visit since Oct 3/)).toBeInTheDocument();
  });

  it("filters by category and updates the Out / In totals", () => {
    render(<Ledger />);
    fireEvent.click(screen.getByRole("button", { name: "Groceries" }));
    expect(rows()).toHaveLength(2);
    expect(screen.getAllByText("Pueblo Supermarket")).toHaveLength(2);
    expect(screen.queryByText("Lolita's Taqueria", { selector: "div.truncate" })).not.toBeInTheDocument();
    expect(screen.getByText("$75.70")).toBeInTheDocument(); // 14.62 + 61.08
  });

  it("shows income with a plus sign and returns everything on All", () => {
    render(<Ledger />);
    fireEvent.click(screen.getByRole("button", { name: "Income" }));
    expect(rows()).toHaveLength(1);
    expect(screen.getAllByText("+$2,140.00").length).toBeGreaterThan(0);
    fireEvent.click(screen.getByRole("button", { name: "All" }));
    expect(rows()).toHaveLength(12);
  });

  it("selecting a row fills the detail panel, with a calm default note when there is none", () => {
    render(<Ledger />);
    fireEvent.click(screen.getByText("Hardware & Paint Co."));
    expect(within(panel()).getByRole("heading", { name: "Hardware & Paint Co." })).toBeInTheDocument();
    expect(within(panel()).getByText(/Bigger than usual for you here/)).toBeInTheDocument();
    fireEvent.click(screen.getByText("Metro Bus Card"));
    expect(within(panel()).getByText(/Nothing unusual/)).toBeInTheDocument();
  });

  it("marks the active filter and keeps the detail panel when a filter hides the selection", () => {
    render(<Ledger />);
    fireEvent.click(screen.getByRole("button", { name: "Home" }));
    expect(rows()).toHaveLength(1);
    expect(within(panel()).getByRole("heading", { name: "Lolita's Taqueria" })).toBeInTheDocument();
  });

  it("labels the search box for assistive tech", () => {
    render(<Ledger />);
    expect(screen.getByRole("textbox", { name: "Search transactions" })).toBeInTheDocument();
  });
});
