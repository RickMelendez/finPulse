const formatters = new Map<boolean, Intl.NumberFormat>();

function currencyFormat(cents: boolean) {
  let formatter = formatters.get(cents);
  if (!formatter) {
    formatter = new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: cents ? 2 : 0,
      maximumFractionDigits: cents ? 2 : 0,
    });
    formatters.set(cents, formatter);
  }
  return formatter;
}

export function formatUsd(amount: number, cents = true): string {
  return currencyFormat(cents).format(amount);
}

/** "+" for income, a typographic minus for spending, no sign at zero. */
export function formatSignedUsd(amount: number, cents = true): string {
  if (amount === 0) return formatUsd(0, cents);
  return `${amount > 0 ? "+" : "−"}${formatUsd(Math.abs(amount), cents)}`;
}

export function sumAmounts(
  items: { amount: number }[],
  predicate?: (amount: number) => boolean,
): number {
  return items.reduce((total, item) => (predicate && !predicate(item.amount) ? total : total + item.amount), 0);
}
