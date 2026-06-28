export function formatNumber(value: number, digits = 0) {
  return Number(value.toFixed(digits)).toLocaleString("en-NG", {
    maximumFractionDigits: digits,
    minimumFractionDigits: digits
  });
}

export function formatMoney(value: number) {
  return `NGN ${Math.round(value).toLocaleString("en-NG")}`;
}

