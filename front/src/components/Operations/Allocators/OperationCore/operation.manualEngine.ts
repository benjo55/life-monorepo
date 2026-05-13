import {
  BaseSupportLine,
  BaseCompartment,
  BaseSummary,
} from "./operation.types";
import { AllocationStrategy } from "./allocation.strategy";
import { OperationCategory } from "./operation.types";

/* =========================================================
   APPLY AMOUNT WITHOUT NAV (🔥 FIXED)
========================================================= */

function applyAmountWithoutNav<TSupport extends BaseSupportLine>(
  support: TSupport,
  amount: number,
  category: OperationCategory,
): TSupport {
  const positiveAmount = Math.abs(amount);

  /* ================= INVEST ================= */
  if (category === OperationCategory.INVEST) {
    return {
      ...support,
      contributionAmount: positiveAmount,
      contributionShares: 0,
      remainingShares: support.existingShares,
      remainingValue: support.existingValue + positiveAmount,
    } as TSupport;
  }

  /* ================= DIVEST ================= */
  if (category === OperationCategory.DIVEST) {
    return {
      ...support,
      withdrawalAmount: -positiveAmount, // 🔥 moteur impose le signe
      withdrawalShares: 0,
      remainingShares: support.existingShares,
      remainingValue: support.existingValue - positiveAmount,
    } as TSupport;
  }

  return support;
}

/* =========================================================
   RECOMPUTE SUPPORT (🔥 FIXED)
========================================================= */

export function recomputeManualSupport<
  TSupport extends BaseSupportLine,
  TSummary extends BaseSummary,
>(
  support: TSupport,
  amount: number,
  strategy: AllocationStrategy<TSupport, TSummary>,
  category: OperationCategory,
): TSupport {
  const nav = support.nav ?? 0;

  const positiveAmount = Math.abs(amount); // 🔥 toujours positif

  if (nav === 0) {
    return applyAmountWithoutNav(support, positiveAmount, category);
  }

  return strategy.computeSupport(support, {
    category, // ✅ remplacé
    amountDelta: positiveAmount, // 🔥 jamais négatif
  });
}

/* =========================================================
   COMPUTE SUMMARY (OK)
========================================================= */

export function computeManualSummary<
  TSupport extends BaseSupportLine,
  TSummary extends BaseSummary,
>(
  compartments: BaseCompartment<TSupport>[],
  summary: TSummary,
  strategy: AllocationStrategy<TSupport, TSummary>,
): TSummary {
  let totalAmount = 0;
  let totalShares = 0;
  let totalValue = 0;

  compartments.forEach((comp) => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    comp.supports.forEach((support: any) => {
      const fields = strategy.getSummaryFields(support);

      totalShares += fields.shares ?? 0;
      totalValue += fields.value ?? 0;

      if (strategy.getOperationAmount) {
        totalAmount += strategy.getOperationAmount(support);
      }
    });
  });

  return {
    ...summary,
    totalAmount,
    totalShares,
    totalValue,
  };
}
