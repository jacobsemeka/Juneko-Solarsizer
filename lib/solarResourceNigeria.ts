import { nigeriaSolarDatabase, states } from "./solar/nigeriaSolarDatabase";

export const solarResourceNigeria = Object.fromEntries(
  Object.entries(nigeriaSolarDatabase).map(([state, profile]) => [state, profile.peakSunHours])
) as Record<string, number>;

export { states };
