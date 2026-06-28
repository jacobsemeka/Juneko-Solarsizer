import { calculateFinancials } from "@/lib/engines/financialEngine";
import type { LoadInput, LoadSummary, ProjectModel, SizingResult } from "@/lib/types";

export function calculateMicrogridFinancials(project: ProjectModel, load: LoadSummary, sizing: SizingResult) {
  return calculateFinancials(withAnchorRevenue(project), load, sizing);
}

function withAnchorRevenue(project: ProjectModel): ProjectModel {
  const anchorRevenueFromLoads = annualEnergyByCategory(project.loads, "Anchor") * (project.financial.anchorLoadTariffPerKwh ?? project.microgrid?.anchorCustomerTariffPerKwh ?? project.financial.targetTariffPerKwh);
  const anchorRevenueFromManual = (project.microgrid?.anchorCustomerDemandKwhDay ?? 0) * 365 * (project.microgrid?.anchorCustomerTariffPerKwh ?? project.financial.anchorLoadTariffPerKwh ?? project.financial.targetTariffPerKwh);
  const connectionRevenue = totalCustomers(project.loads) * ((project.financial.meterFee ?? 0) + (project.financial.connectionCharge ?? 0));
  const targetTariffPerKwh = nonAnchorWeightedTariff(project);
  return {
    ...project,
    financial: {
      ...project.financial,
      targetTariffPerKwh,
      anchorCustomerRevenue: anchorRevenueFromLoads + anchorRevenueFromManual + connectionRevenue
    }
  };
}

function annualEnergy(load: LoadInput) {
  return load.quantity * load.powerKw * load.hoursPerDay * 365;
}

function annualEnergyByCategory(loads: LoadInput[], category: string) {
  return loads.filter((load) => load.category === category).reduce((sum, load) => sum + annualEnergy(load), 0);
}

function nonAnchorWeightedTariff(project: ProjectModel) {
  let energy = 0;
  let revenue = 0;
  for (const load of project.loads) {
    if (load.category === "Anchor") continue;
    const loadEnergy = annualEnergy(load);
    const tariff = tariffForLoad(project, load);
    energy += loadEnergy;
    revenue += loadEnergy * tariff;
  }
  return energy > 0 ? revenue / energy : project.financial.targetTariffPerKwh;
}

function tariffForLoad(project: ProjectModel, load: LoadInput) {
  if (load.category === "Commercial" || load.category === "Productive") return project.financial.commercialTariffPerKwh ?? project.financial.targetTariffPerKwh;
  if (load.category === "Institutional" || load.category === "Community") return project.financial.institutionalTariffPerKwh ?? project.financial.targetTariffPerKwh;
  return project.financial.residentialTariffPerKwh ?? project.financial.targetTariffPerKwh;
}

function totalCustomers(loads: LoadInput[]) {
  return loads
    .filter((load) => load.category === "Residential")
    .reduce((sum, load) => sum + load.quantity, 0);
}
