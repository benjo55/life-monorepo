import { RowBuilderConfig } from "../OperationCore/operation.rowBuilder";
import { WithdrawalSupportLine } from "./withdrawal.types";

export const withdrawalRowMapper: RowBuilderConfig<WithdrawalSupportLine> = {
  getOperationAmount: (s) => s.withdrawalAmount ?? 0,
  getSimulatedShares: (s) => s.remainingShares ?? 0,
  getSimulatedAmount: (s) => s.remainingValue ?? 0,
};
