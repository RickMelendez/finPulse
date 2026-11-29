import { formatSignedUsd, formatUsd, sumAmounts } from "./format";

describe("formatUsd", () => {
  it("formats cents and whole dollars", () => {
    expect(formatUsd(1234.5)).toBe("$1,234.50");
    expect(formatUsd(1234.5, false)).toBe("$1,235");
    expect(formatUsd(0)).toBe("$0.00");
  });

  it("formats negatives with a leading minus", () => {
    expect(formatUsd(-612.47)).toBe("-$612.47");
  });
});

describe("formatSignedUsd", () => {
  it("uses + for income and a typographic minus for spending", () => {
    expect(formatSignedUsd(2140)).toBe("+$2,140.00");
    expect(formatSignedUsd(-23.4)).toBe("−$23.40");
  });

  it("shows no sign at zero (regression: used to render −$0.00)", () => {
    expect(formatSignedUsd(0)).toBe("$0.00");
    expect(formatSignedUsd(0, false)).toBe("$0");
  });
});

describe("sumAmounts", () => {
  const items = [{ amount: 10 }, { amount: -4.5 }, { amount: -0.5 }];
  it("sums everything by default", () => expect(sumAmounts(items)).toBeCloseTo(5));
  it("sums only amounts that pass the predicate", () => {
    expect(sumAmounts(items, (amount) => amount < 0)).toBeCloseTo(-5);
  });
  it("returns 0 for an empty list", () => expect(sumAmounts([])).toBe(0));
});
