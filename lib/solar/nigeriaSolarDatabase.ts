const northern = 6.0;
const middle = 5.4;
const southern = 4.6;

export type SolarStateProfile = {
  state: string;
  region: "north" | "middle-belt" | "south";
  peakSunHours: number;
  monthlyIrradiation: number[];
  averageTemperatureC: number;
};

const monthlyShape = [0.92, 0.96, 1.02, 1.04, 1.01, 0.94, 0.88, 0.86, 0.91, 1, 1.1, 1.16];

function profile(state: string, region: SolarStateProfile["region"], peakSunHours: number, averageTemperatureC: number): SolarStateProfile {
  return {
    state,
    region,
    peakSunHours,
    averageTemperatureC,
    monthlyIrradiation: monthlyShape.map((factor) => Number((peakSunHours * factor).toFixed(2)))
  };
}

export const nigeriaSolarDatabase: Record<string, SolarStateProfile> = {
  Abia: profile("Abia", "south", southern, 27),
  Adamawa: profile("Adamawa", "north", 5.9, 31),
  "Akwa Ibom": profile("Akwa Ibom", "south", 4.4, 27),
  Anambra: profile("Anambra", "south", 4.7, 28),
  Bauchi: profile("Bauchi", "north", 6.0, 30),
  Bayelsa: profile("Bayelsa", "south", 4.2, 27),
  Benue: profile("Benue", "middle-belt", middle, 29),
  Borno: profile("Borno", "north", 6.3, 32),
  "Cross River": profile("Cross River", "south", 4.3, 27),
  Delta: profile("Delta", "south", 4.5, 28),
  Ebonyi: profile("Ebonyi", "south", 4.8, 28),
  Edo: profile("Edo", "south", 4.6, 28),
  Ekiti: profile("Ekiti", "south", 4.9, 27),
  Enugu: profile("Enugu", "south", 4.8, 28),
  FCT: profile("FCT", "middle-belt", 5.5, 29),
  Gombe: profile("Gombe", "north", 6.0, 31),
  Imo: profile("Imo", "south", 4.6, 27),
  Jigawa: profile("Jigawa", "north", 6.1, 32),
  Kaduna: profile("Kaduna", "north", 5.8, 30),
  Kano: profile("Kano", "north", 6.0, 31),
  Katsina: profile("Katsina", "north", 6.2, 32),
  Kebbi: profile("Kebbi", "north", 6.0, 31),
  Kogi: profile("Kogi", "middle-belt", 5.3, 29),
  Kwara: profile("Kwara", "middle-belt", 5.4, 29),
  Lagos: profile("Lagos", "south", 4.5, 27),
  Nasarawa: profile("Nasarawa", "middle-belt", 5.4, 29),
  Niger: profile("Niger", "middle-belt", 5.6, 30),
  Ogun: profile("Ogun", "south", 4.7, 27),
  Ondo: profile("Ondo", "south", 4.7, 27),
  Osun: profile("Osun", "south", 4.8, 27),
  Oyo: profile("Oyo", "south", 4.9, 28),
  Plateau: profile("Plateau", "middle-belt", 5.7, 26),
  Rivers: profile("Rivers", "south", 4.2, 27),
  Sokoto: profile("Sokoto", "north", 6.2, 33),
  Taraba: profile("Taraba", "middle-belt", 5.7, 29),
  Yobe: profile("Yobe", "north", 6.2, 32),
  Zamfara: profile("Zamfara", "north", 6.1, 32)
};

export const states = Object.keys(nigeriaSolarDatabase);

export function getSolarProfile(state: string): SolarStateProfile {
  return nigeriaSolarDatabase[state] ?? profile(state, "middle-belt", 5.2, 29);
}
