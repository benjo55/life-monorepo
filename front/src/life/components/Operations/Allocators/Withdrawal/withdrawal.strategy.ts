import { AllocationStrategy } from "../OperationCore/allocation.strategy";
import { AllocationContext } from "../OperationCore/allocation.context";
import {
  WithdrawalCompartment,
  WithdrawalSummary,
  WithdrawalSupportLine,
} from "./withdrawal.types";
import { OperationCategory } from "../OperationCore/operation.types";

export const withdrawalStrategy: AllocationStrategy<
  WithdrawalSupportLine,
  WithdrawalSummary
> = {
  computeSupport(
    support: WithdrawalSupportLine,
    ctx: { category: OperationCategory; amountDelta: number },
  ): WithdrawalSupportLine {
    const nav = support.nav ?? 0;
    if (nav === 0) return support;

    /* ================= INPUT ================= */
    const requestedAmount = Math.abs(ctx.amountDelta); // toujours positif

    /* ================= SHARES ================= */
    const maxWithdrawableShares = support.existingShares;
    const requestedShares = requestedAmount / nav;

    const sharesWithdrawn = Math.min(requestedShares, maxWithdrawableShares);

    /* ================= RESULT ================= */
    const remainingShares = support.existingShares - sharesWithdrawn;
    const remainingValue = remainingShares * nav;

    return {
      ...support,

      // ✅ POSITIF pour l’UI
      withdrawalShares: sharesWithdrawn,
      withdrawalAmount: sharesWithdrawn * nav,

      remainingShares,
      remainingValue,
    };
  },

  getSummaryFields(support: WithdrawalSupportLine) {
    return {
      shares: support.withdrawalShares ?? 0,
      value: support.withdrawalAmount ?? 0,
    };
  },

  getOperationAmount(support) {
    return support.withdrawalAmount ?? 0;
  },

  validate(
    context: AllocationContext<
      WithdrawalSupportLine,
      WithdrawalCompartment,
      WithdrawalSummary
    >,
  ): string[] {
    const errors: string[] = [];

    let total = 0;

    context.compartments.forEach((c) => {
      c.supports.forEach((s) => {
        total += s.withdrawalAmount ?? 0;
      });
    });

    if (total === 0) {
      errors.push("Aucun montant retiré");
    }

    return errors;
  },
};
