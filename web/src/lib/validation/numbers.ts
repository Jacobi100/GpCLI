/** Non-negative number with at most `places` decimals, or null. Accepts a decimal comma. */
export function parseDecimal(text: string, places = 2): number | null {
  const value = text.trim().replace(",", ".");
  if (!new RegExp(`^(\\d+(\\.\\d{0,${places}})?|\\.\\d{1,${places}})$`).test(value)) return null;
  const number = Number(value);
  return number <= 9999 ? number : null;
}
