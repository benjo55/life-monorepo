import { AllocationStrategy } from "../OperationCore/allocation.strategy";
import { AllocationContext } from "../OperationCore/allocation.context";
import {
  ArbitrageCompartment,
  ArbitrageSummary,
  ArbitrageSupportLine,
} from "./arbitrage.types";
import { OperationFlow } from "../OperationCore/operation.enums";

export const arbitrageStrategy: AllocationStrategy<
  ArbitrageSupportLine,
  ArbitrageSummary
> = {
  computeSupport(
    support: ArbitrageSupportLine,
    ctx: { amountDelta: number }, // ✅ direction supprimé
  ): ArbitrageSupportLine {
    const nav = support.nav ?? 0;
    if (nav === 0) return support;

    const shares = ctx.amountDelta / nav;

    /* ================= SOURCE ================= */
    if (support.flow === OperationFlow.SOURCE) {
      const sharesSold = Math.min(shares, support.existingShares);

      return {
        ...support,
        arbitrageShares: sharesSold,
        arbitrageAmount: sharesSold * nav,
        newTotalShares: support.existingShares - sharesSold,
        newTotalValue: (support.existingShares - sharesSold) * nav,
      };
    }

    /* ================= TARGET ================= */
    if (support.flow === OperationFlow.TARGET) {
      return {
        ...support,
        arbitrageShares: shares,
        arbitrageAmount: ctx.amountDelta,
        newTotalShares: support.existingShares + shares,
        newTotalValue: (support.existingShares + shares) * nav,
      };
    }

    return support;
  },

  getSummaryFields(support: ArbitrageSupportLine) {
    return {
      shares: support.arbitrageShares ?? 0,
      value: support.arbitrageAmount ?? 0,
    };
  },

  getOperationAmount(support) {
    return support.arbitrageAmount ?? 0;
  },

  validate(
    context: AllocationContext<
      ArbitrageSupportLine,
      ArbitrageCompartment,
      ArbitrageSummary
    >,
  ): string[] {
    const errors: string[] = [];

    let totalSource = 0;
    let totalTarget = 0;

    context.compartments.forEach((c) => {
      c.supports.forEach((s) => {
        if (s.flow === OperationFlow.SOURCE) {
          totalSource += s.arbitrageAmount ?? 0;
        }
        if (s.flow === OperationFlow.TARGET) {
          totalTarget += s.arbitrageAmount ?? 0;
        }
      });
    });

    if (totalSource === 0) errors.push("Aucune source sélectionnée");
    if (totalTarget === 0) errors.push("Aucune cible sélectionnée");

    if (Math.abs(totalSource - totalTarget) > 0.01) {
      errors.push("Arbitrage non équilibré");
    }

    return errors;
  },
};
