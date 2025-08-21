export const formatNumber = (n: number | null | undefined, opts?: Intl.NumberFormatOptions) =>
  typeof n === "number" ? new Intl.NumberFormat("en-US", opts).format(n) : "—"

export const formatUSD = (n: number | null | undefined, opts?: Intl.NumberFormatOptions) =>
  typeof n === "number" ? `$${new Intl.NumberFormat("en-US", opts).format(n)}` : "—"
