import type { Route } from "./types";
import { DEFAULT_ROUTE, MOBILE_ROUTES, ROUTE_TABLE, findRoute, parseRoute } from "./routes";

describe("parseRoute", () => {
  it.each([
    ["#/home", "home"],
    ["#/ask", "ask"],
    ["#/ledger", "ledger"],
    ["#/plans", "plans"],
  ])("%s -> %s", (hash, route) => expect(parseRoute(hash)).toBe(route));

  it.each([
    [""],
    ["#"],
    ["#/"],
    ["#/nope"],
    ["#/ASK"],
    ["#ask"],
    ["#/ask/extra"],
    ["#/constructor"],
    ["#/__proto__"],
    ["#/%00"],
  ])("falls back to home for %j", (hash) => expect(parseRoute(hash)).toBe(DEFAULT_ROUTE));

  it("reads location.hash by default", () => {
    location.hash = "#/plans";
    expect(parseRoute()).toBe("plans");
  });
});

describe("route table", () => {
  const everyRoute: Record<Route, true> = { home: true, ask: true, ledger: true, plans: true };

  it("has exactly one row per Route", () => {
    expect(ROUTE_TABLE.map((route) => route.id).sort()).toEqual(Object.keys(everyRoute).sort());
  });
  it("gives each route a label and a screen", () => {
    for (const route of ROUTE_TABLE) {
      expect(route.label).not.toBe("");
      expect(route.Screen).toBeTypeOf("function");
    }
  });
  it("orders the mobile bar without gaps or repeats", () => {
    expect(MOBILE_ROUTES.map((route) => route.id)).toEqual(["home", "ledger", "ask", "plans"]);
    expect(new Set(ROUTE_TABLE.map((route) => route.mobileOrder)).size).toBe(ROUTE_TABLE.length);
  });
  it("features a single route", () => expect(ROUTE_TABLE.filter((route) => route.featured)).toHaveLength(1));
  it("findRoute returns the matching row", () => expect(findRoute("ledger").label).toBe("Ledger"));
});
