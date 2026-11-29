import type { ComponentType } from "react";
import { AskIcon, HomeIcon, LedgerIcon, PlansIcon } from "./components/Icons";
import Ask from "./screens/Ask";
import Home from "./screens/Home";
import Ledger from "./screens/Ledger";
import Plans from "./screens/Plans";
import type { GoTo, Route } from "./types";

export type RouteConfig = {
  id: Route;
  label: string;
  Icon: ComponentType<{ className?: string }>;
  Screen: ComponentType<{ go: GoTo }>;
  /** Position in the mobile tab bar (the desktop rail follows table order). */
  mobileOrder: number;
  /** Raised centre button in the mobile tab bar. */
  featured?: boolean;
  badge?: string;
};

/** One row per screen. Nav, tab bar and the router all read this table. */
export const ROUTE_TABLE: RouteConfig[] = [
  { id: "home", label: "For you", Icon: HomeIcon, Screen: Home, mobileOrder: 0 },
  { id: "ask", label: "Ask", Icon: AskIcon, Screen: Ask, mobileOrder: 2, featured: true, badge: "3 new" },
  { id: "ledger", label: "Ledger", Icon: LedgerIcon, Screen: Ledger, mobileOrder: 1 },
  { id: "plans", label: "Plans", Icon: PlansIcon, Screen: Plans, mobileOrder: 3 },
];

export const DEFAULT_ROUTE: Route = "home";
export const MOBILE_ROUTES = [...ROUTE_TABLE].sort((a, b) => a.mobileOrder - b.mobileOrder);

export function findRoute(id: Route): RouteConfig {
  return ROUTE_TABLE.find((route) => route.id === id) ?? ROUTE_TABLE[0]!;
}

/** "#/ask" -> "ask". Anything unknown or empty falls back to the default route. */
export function parseRoute(hash: string = location.hash): Route {
  const id = hash.replace("#/", "");
  return ROUTE_TABLE.find((route) => route.id === id)?.id ?? DEFAULT_ROUTE;
}
