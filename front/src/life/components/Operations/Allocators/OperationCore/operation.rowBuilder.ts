import { OperationRow } from "../OperationUI/OperationTableBase";
import { BaseSupportLine } from "./operation.types";

export interface RowBuilderConfig<TSupport extends BaseSupportLine> {
  getOperationAmount: (s: TSupport) => number | undefined;
  getSimulatedShares: (s: TSupport) => number | undefined;
  getSimulatedAmount: (s: TSupport) => number | undefined;
}

export function buildOperationRows<TSupport extends BaseSupportLine>(
  supports: TSupport[],
  compartmentId: number,
  holdings: Record<number, { pru?: number; performance?: number }>,
  config: RowBuilderConfig<TSupport>,
): OperationRow[] {
  return supports.map((s) => {
    const holding = holdings[s.supportId];

    // 🔥 sécurisation ABSOLUE des valeurs (clé du bug)
    const operationAmount = config.getOperationAmount(s) ?? 0;
    const simulatedShares =
      config.getSimulatedShares(s) ?? s.existingShares ?? 0;
    const simulatedAmount =
      config.getSimulatedAmount(s) ?? s.existingValue ?? 0;

    return {
      meta: {
        compartmentId,
        supportId: s.supportId,
        flow: s.flow,
      },
      isin: s.isin ?? "",
      label: s.supportName,

      vl: s.nav,
      vlDate: s.navDate,

      pru: holding?.pru,
      performance:
        holding?.performance != null ? holding.performance / 100 : undefined,

      initialShares: s.existingShares ?? 0,
      initialAmount: s.existingValue ?? 0,

      operationAmount, // 🔥 jamais undefined → plus de reset
      simulatedShares,
      simulatedAmount,

      isNew: s.isNew == true, // 🔥 flag pour différencier les nouveaux supports
      flow: s.flow,
    };
  });
}
