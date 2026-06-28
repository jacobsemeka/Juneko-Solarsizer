export type TariffBand = "A" | "B" | "C" | "D";

export const nigeriaTariffProxy: Record<TariffBand, number> = {
  A: 225,
  B: 120,
  C: 85,
  D: 65
};

export function blendedTariff(energyByBand: Partial<Record<TariffBand, number>>) {
  const totalEnergy = Object.values(energyByBand).reduce((sum, value) => sum + (value ?? 0), 0);
  if (!totalEnergy) return 0;
  return Object.entries(energyByBand).reduce((sum, [band, energy]) => sum + (energy ?? 0) * nigeriaTariffProxy[band as TariffBand], 0) / totalEnergy;
}
