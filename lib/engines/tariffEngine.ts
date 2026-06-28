export function requiredTariffForTargetRevenue(requiredAnnualRevenue: number, annualEnergyKwh: number, collectionEfficiency = 0.9) {
  return requiredAnnualRevenue / Math.max(annualEnergyKwh * collectionEfficiency, 1);
}

export function annualRevenue(energySoldKwh: number, tariffPerKwh: number, collectionEfficiency = 0.9) {
  return energySoldKwh * tariffPerKwh * collectionEfficiency;
}
