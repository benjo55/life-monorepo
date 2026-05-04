import { ArbitrageSupportLine } from "./arbitrage.types";
import { OperationFlow } from "../OperationCore/operation.enums";

export function computeTotalSource(supports: ArbitrageSupportLine[]): number {
  return supports
    .filter((s) => s.flow === OperationFlow.SOURCE)
    .reduce((sum, s) => sum + (s.arbitrageAmount ?? 0), 0);
}

export function distributeTargets(
  supports: ArbitrageSupportLine[],
  totalSource: number,
): ArbitrageSupportLine[] {
  const targets = supports.filter((s) => s.flow === OperationFlow.TARGET);

  if (!targets.length || totalSource === 0) return supports;

  const totalWeight = targets.reduce((sum, t) => sum + (t.newWeight || 0), 0);

  return supports.map((s) => {
    if (s.flow !== OperationFlow.TARGET) return s;

    const nav = s.nav ?? 0;
    if (nav === 0) return s;

    const weight =
      totalWeight > 0 ? s.newWeight / totalWeight : 1 / targets.length;

    const amount = totalSource * weight;
    const shares = amount / nav;

    return {
      ...s,
      arbitrageAmount: amount,
      arbitrageShares: shares,
      newTotalShares: s.existingShares + shares,
      newTotalValue: (s.existingShares + shares) * nav,
    };
  });
}
