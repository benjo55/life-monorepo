// operation.manual.helpers.ts

import { cloneCompartments } from "./allocation.utils";
import {
  computeManualSummary,
  recomputeManualSupport,
} from "./operation.manualEngine";
import { BaseSupportLine, OperationCategory } from "./operation.types";

/* =========================================================
   APPLY AMOUNT WITHOUT NAV (🔥 FIXED)
========================================================= */

export function applyAmountWithoutNav<TSupport extends BaseSupportLine>(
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
      withdrawalAmount: -positiveAmount, // 🔥 signe géré ici
      withdrawalShares: 0,
      remainingShares: support.existingShares,
      remainingValue: support.existingValue - positiveAmount,
    } as TSupport;
  }

  return support;
}

/* =========================================================
   MANUAL UPDATE (🔥 FIXED)
========================================================= */

export function applyManualSupportUpdate<
  TState extends { compartments: any[]; summary: any },
  TStrategy,
>(
  state: TState,
  payload: {
    compartmentId: number;
    supportId: number;
    amount: number;
  },
  strategy: TStrategy,
  category: OperationCategory, // ✅ remplacé
) {
  const compartments = cloneCompartments(state.compartments);

  const comp = compartments.find(
    (c) => c.compartmentId === payload.compartmentId,
  );
  if (!comp) return state;

  const positiveAmount = Math.abs(payload.amount); // 🔥 CRUCIAL

  comp.supports = comp.supports.map((s: any) => {
    if (String(s.supportId) !== String(payload.supportId)) return s;

    const updated = recomputeManualSupport(
      s,
      positiveAmount, // 🔥 toujours positif
      strategy as any,
      category, // ✅
    );

    return {
      ...s,
      ...updated,
      flow: s.flow, // 🔥 ne jamais écraser
      isNew: s.isNew, // 🔥 ne jamais écraser
    };
  });

  const summary = computeManualSummary(
    compartments,
    state.summary,
    strategy as any,
  );

  return {
    ...state,
    compartments,
    summary,
    validationErrors: [],
  };
}
