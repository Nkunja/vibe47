const compactFormatter = new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 });

export function compactNumber(n: number | undefined | null): string {
  return compactFormatter.format(n ?? 0);
}
