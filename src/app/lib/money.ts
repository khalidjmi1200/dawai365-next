export function toMajor(minor?: number | null): number {
  if (minor == null) return 0;
  return Math.round(minor) / 100;
}

export function formatMoney(amountMajor: number, currency = "INR", locale?: string) {
  try {
    return new Intl.NumberFormat(locale, { style: "currency", currency }).format(amountMajor);
  } catch {
    return `${amountMajor} ${currency}`;
  }
}
