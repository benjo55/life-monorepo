import {
  BaseCompartment,
  BaseSupportLine,
  BaseSummary,
} from "./operation.types";

/* =========================================================
   GENERIC RESET
========================================================= */

export function resetOperationState<
  TSupport extends BaseSupportLine,
  TCompartment extends BaseCompartment<TSupport>,
  TSummary extends BaseSummary,
>(
  compartments: TCompartment[],
  summary: TSummary,
  config: {
    resetSupport: (s: TSupport) => TSupport;
  },
) {
  const resetCompartments = compartments.map((c) => ({
    ...c,
    supports: c.supports.map(config.resetSupport),
  }));

  return {
    compartments: resetCompartments,
    summary: {
      ...summary,
      totalAmount: 0,
      totalShares: 0,
      totalValue: summary.totalValue, // 🔥 important
    },
  };
}
