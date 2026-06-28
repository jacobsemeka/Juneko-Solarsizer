export function escalate(value: number, rate: number, year: number) {
  return value * (1 + rate) ** Math.max(0, year - 1);
}

export function realDiscountRate(nominalRate: number, inflationRate: number) {
  return (1 + nominalRate) / (1 + inflationRate) - 1;
}
