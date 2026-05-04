import FinancialSupport from "./FinancialSupport";

export interface OperationSupportAllocation {
  id?: number;
  operationId?: number;

  supportId: number;

  // 🔥 OPTIONNEL → calculé dynamiquement
  amount?: number;
  percentage?: number;
  shares?: number;

  navAtOperation?: number | null;
  navDateAtOperation?: Date | null;
  estimatedNav?: number | null;

  // 🔥 OPTIONNEL côté UI / OBLIGATOIRE côté API
  compartmentId: number;
  flow?: "SOURCE" | "TARGET";

  compartment?: {
    id: number;
    label: string;
  };

  pru?: number | null;
  performance?: number | null;

  support?: FinancialSupport;

  currentShares?: number | null;
  currentAmount?: number | null;

  estimatedShares?: number | null;
  estimatedAmount?: number | null;

  // 🔹 Front uniquement
  calculatedAmount?: number;
}
