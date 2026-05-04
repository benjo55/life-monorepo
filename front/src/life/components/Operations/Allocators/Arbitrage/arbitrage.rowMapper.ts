import { RowBuilderConfig } from "../OperationCore/operation.rowBuilder";
import { ArbitrageSupportLine } from "./arbitrage.types";

export const arbitrageRowMapper: RowBuilderConfig<ArbitrageSupportLine> = {
  getOperationAmount: (s) => s.arbitrageAmount ?? 0,
  getSimulatedShares: (s) => s.newTotalShares ?? 0,
  getSimulatedAmount: (s) => s.newTotalValue ?? 0,
};
