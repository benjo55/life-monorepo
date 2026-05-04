import { ArbitrageSupportLine } from "./arbitrage.types";

export const resetArbitrageSupport = (s: ArbitrageSupportLine) => ({
  ...s,
  arbitrageAmount: 0,
  arbitrageShares: 0,
  newTotalShares: s.existingShares,
  newTotalValue: s.existingValue,
});
