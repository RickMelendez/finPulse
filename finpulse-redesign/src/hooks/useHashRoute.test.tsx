import { act, renderHook } from "@testing-library/react";
import { useHashRoute } from "./useHashRoute";

describe("useHashRoute", () => {
  it("starts from the current hash", () => {
    location.hash = "#/ledger";
    expect(renderHook(() => useHashRoute()).result.current.route).toBe("ledger");
  });

  it("falls back to home for an empty or unknown hash", () => {
    location.hash = "#/garbage";
    expect(renderHook(() => useHashRoute()).result.current.route).toBe("home");
  });

  it("go() updates the route and the URL hash", () => {
    const { result } = renderHook(() => useHashRoute());
    act(() => result.current.go("plans"));
    expect(result.current.route).toBe("plans");
    expect(location.hash).toBe("#/plans");
    expect(window.scrollTo).toHaveBeenCalledWith(0, 0);
  });

  it("go() to the current route does nothing", () => {
    const { result } = renderHook(() => useHashRoute());
    const before = vi.mocked(window.scrollTo).mock.calls.length;
    act(() => result.current.go("home"));
    expect(vi.mocked(window.scrollTo).mock.calls.length).toBe(before);
  });

  it("follows hashchange (back/forward, typed deep links)", () => {
    const { result } = renderHook(() => useHashRoute());
    act(() => {
      location.hash = "#/ask";
      window.dispatchEvent(new HashChangeEvent("hashchange"));
    });
    expect(result.current.route).toBe("ask");
  });

  it("stops listening after unmount", () => {
    const remove = vi.spyOn(window, "removeEventListener");
    renderHook(() => useHashRoute()).unmount();
    expect(remove).toHaveBeenCalledWith("hashchange", expect.any(Function));
  });
});
