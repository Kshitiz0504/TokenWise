
export function formatCurrency(amount: number): string {

  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);

}

export function formatNumber(value: number): string {

  return new Intl.NumberFormat("en-US").format(value);

}

export function formatPercentage(value: number): string {

  return `${value.toFixed(2)}%`;

}

export function formatCompactNumber(value: number): string {

  return new Intl.NumberFormat("en-US", {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(value);

}
