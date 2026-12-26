const plain = new Intl.NumberFormat("en", { maximumFractionDigits: 2, useGrouping: false });

/** 5 → "5", 7.5 → "7.5" */
export const formatNumber = (value: number) => plain.format(value);

/** An average, always with the chosen number of decimals. */
export const formatAverage = (value: number | null, decimals: number) =>
  value === null ? "–" : value.toFixed(decimals);

export const plural = (count: number, one: string, many = `${one}s`) =>
  `${formatNumber(count)} ${count === 1 ? one : many}`;
