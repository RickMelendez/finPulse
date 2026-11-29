import { withViewTransition } from "./view-transition";

describe("withViewTransition", () => {
  afterEach(() => {
    Reflect.deleteProperty(document, "startViewTransition");
  });

  it("runs the update directly when the API is missing", () => {
    const update = vi.fn();
    withViewTransition(update);
    expect(update).toHaveBeenCalledTimes(1);
  });

  it("hands the update to startViewTransition when available", () => {
    const update = vi.fn();
    const start = vi.fn((callback: () => void) => callback());
    Object.assign(document, { startViewTransition: start });
    withViewTransition(update);
    expect(start).toHaveBeenCalledTimes(1);
    expect(update).toHaveBeenCalledTimes(1);
  });
});
