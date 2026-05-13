import { WithdrawalSupportLine } from "./withdrawal.types";

export const resetWithdrawalSupport = (s: WithdrawalSupportLine) => ({
  ...s,
  withdrawalAmount: 0,
  withdrawalShares: 0,
  remainingShares: s.existingShares,
  remainingValue: s.existingValue,
});
