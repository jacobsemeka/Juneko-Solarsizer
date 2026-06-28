export function degradedOutput(initialValue: number, annualDegradation: number, year: number) {
  return initialValue * (1 - annualDegradation) ** Math.max(0, year - 1);
}

export function batteryCapacityAfterYears(initialKwh: number, annualFade: number, year: number) {
  return degradedOutput(initialKwh, annualFade, year);
}
