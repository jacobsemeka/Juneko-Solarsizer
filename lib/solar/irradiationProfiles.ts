import { getSolarProfile } from "./nigeriaSolarDatabase";

export function monthlyPvYieldKwhPerKwp(state: string, performanceRatio: number) {
  const profile = getSolarProfile(state);
  const days = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  return profile.monthlyIrradiation.map((psh, index) => ({
    month: new Date(2026, index, 1).toLocaleString("en", { month: "short" }),
    yieldKwhPerKwp: Number((psh * days[index] * performanceRatio).toFixed(1))
  }));
}
