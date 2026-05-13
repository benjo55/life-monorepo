import { BaseSupportLine } from "./operation.types";

export interface OperationRowMapping<TSupport extends BaseSupportLine> {
  getOperationAmount: (support: TSupport) => number;
  getSimulatedShares: (support: TSupport) => number;
  getSimulatedAmount: (support: TSupport) => number;
}
