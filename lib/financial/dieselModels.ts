export function dieselCostPerKwh(dieselPricePerLitre: number, litresPerKwh: number) {
  return dieselPricePerLitre * litresPerKwh;
}

export function annualDieselSpend(dieselKwh: number, dieselPricePerLitre: number, litresPerKwh: number) {
  return dieselKwh * dieselCostPerKwh(dieselPricePerLitre, litresPerKwh);
}
