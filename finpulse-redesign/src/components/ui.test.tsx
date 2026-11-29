import { render } from "@testing-library/react";
import { Bar } from "./ui";

const fill = (container: HTMLElement) => container.querySelector<HTMLElement>(".grow-x")!;
const tick = (container: HTMLElement) => container.querySelector<HTMLElement>(".bg-ink");

describe("Bar", () => {
  it("fills proportionally under the limit and shows no tick", () => {
    const { container } = render(<Bar spent={50} limit={200} color="red" />);
    expect(fill(container).style.width).toBe("25%");
    expect(tick(container)).toBeNull();
  });

  it("clamps the fill to 100% when over the limit and puts a tick where the limit sat", () => {
    const { container } = render(<Bar spent={300} limit={100} color="red" />);
    expect(fill(container).style.width).toBe("100%");
    expect(fill(container).style.background).toContain("persimmon");
    expect(parseFloat(tick(container)!.style.left)).toBeCloseTo(33.33, 1);
  });

  it("stays at exactly 100% (no tick) when spent equals the limit", () => {
    const { container } = render(<Bar spent={100} limit={100} color="red" />);
    expect(fill(container).style.width).toBe("100%");
    expect(tick(container)).toBeNull();
  });

  it("never renders NaN% for a zero limit (regression)", () => {
    const { container } = render(<Bar spent={0} limit={0} color="red" />);
    expect(fill(container).style.width).toBe("0%");
  });
});
