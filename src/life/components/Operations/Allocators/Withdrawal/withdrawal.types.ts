import { OperationSupportAllocation } from "../../../../entities/OperationSupportAllocation";

export type WithdrawalScope =
  | "GLOBAL"
  | "COMPARTMENT"
  | "SUPPORT";

export type WithdrawalInputMode =
  | "AMOUNT"
  | "SHARES"
  | "PERCENTAGE";

export interface WithdrawalState {
  scope: WithdrawalScope;
  inputMode: WithdrawalInputMode;

  selectedCompartmentId?: number;
  selectedSupportId?: number;

  amount?: number;
  shares?: number;
  percentage?: number;

  allocations: OperationSupportAllocation[];

  validationErrors: string[];
}
