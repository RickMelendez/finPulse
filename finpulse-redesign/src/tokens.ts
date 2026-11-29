import type { Category } from "./types";

/** Hex values for inline styles (SVG, chart props). CSS @theme in index.css is the visual source of truth. */
export const tokens = {
  persimmon: "#d4471f",
  persimmonDeep: "#c0391b",
  cobalt: "#2c3e78",
  ink: "#1b1915",
  ochre: "#c08a1e",
  moss: "#5d6b3a",
  mauve: "#8a4b6b",
  teal: "#3f7f7a",
} as const;

export const categoryColor: Record<Category, string> = {
  Groceries: tokens.moss,
  "Eating out": tokens.persimmon,
  Transport: tokens.cobalt,
  Home: tokens.ink,
  Fun: tokens.ochre,
  Subscriptions: tokens.mauve,
  Income: tokens.cobalt,
  Health: tokens.teal,
};
