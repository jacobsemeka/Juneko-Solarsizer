export function dieselEmissionsKg(dieselLitres: number) {
  return dieselLitres * 2.68;
}

export function gridEmissionsKg(energyKwh: number, factorKgPerKwh = 0.42) {
  return energyKwh * factorKgPerKwh;
}

export function avoidedEmissionsKg(renewableKwh: number, displacedFactorKgPerKwh = 0.65) {
  return renewableKwh * displacedFactorKgPerKwh;
}
