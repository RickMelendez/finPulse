import { act, render, screen } from "@testing-library/react";
import { mockMatchMedia, useFakeClock } from "../test/setup";
import { Counter } from "./Counter";

const format = (value: number) => `$${Math.round(value)}`;
const readNumber = () => Number(screen.getByText(/^\$/).textContent!.slice(1));

describe("Counter", () => {
  afterEach(() => mockMatchMedia(false));

  it("jumps straight to the value with prefers-reduced-motion", () => {
    mockMatchMedia(true);
    render(<Counter value={500} format={format} />);
    expect(screen.getByText("$500")).toBeInTheDocument();
  });

  it("counts up from zero to the value over its duration", async () => {
    useFakeClock();
    render(<Counter value={1000} duration={1000} format={format} />);
    expect(screen.getByText("$0")).toBeInTheDocument();
    await act(() => vi.advanceTimersByTimeAsync(500));
    const halfway = readNumber();
    expect(halfway).toBeGreaterThan(0);
    expect(halfway).toBeLessThan(1000);
    await act(() => vi.advanceTimersByTimeAsync(600));
    expect(screen.getByText("$1000")).toBeInTheDocument();
  });

  it("restarts from the number on screen when the value changes mid-count (regression: used to jump back)", async () => {
    useFakeClock();
    const { rerender } = render(<Counter value={100} duration={1000} format={format} />);
    await act(() => vi.advanceTimersByTimeAsync(1100));
    rerender(<Counter value={200} duration={1000} format={format} />);
    await act(() => vi.advanceTimersByTimeAsync(300));
    const midway = readNumber();
    expect(midway).toBeGreaterThan(100);
    rerender(<Counter value={300} duration={1000} format={format} />);
    await act(() => vi.advanceTimersByTimeAsync(20));
    expect(readNumber()).toBeGreaterThanOrEqual(midway);
  });

  it("stops animating after unmount", async () => {
    useFakeClock();
    const { unmount } = render(<Counter value={100} format={format} />);
    unmount();
    expect(vi.getTimerCount()).toBe(0);
  });
});
