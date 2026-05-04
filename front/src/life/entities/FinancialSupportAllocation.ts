import FinancialSupport from "./FinancialSupport";

export default interface FinancialSupportAllocation {
  id: number;
  supportId: number;
  support?: FinancialSupport; // Peut être rempli (lecture seule) ou omis à la création
  allocationPercentage: number; // en %
}
