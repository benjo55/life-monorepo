// operation.manual.helpers.ts

import { cloneCompartments } from "./allocation.utils";
import {
  computeManualSummary,
  recomputeManualSupport,
} from "./operation.manualEngine";
import {
  BaseCompartment,
  BaseSummary,
  BaseSupportLine,
  OperationCategory,
} from "./operation.types";
import { AllocationStrategy } from "./allocation.strategy";

export function applyManualSupportUpdate<
  TSupport extends BaseSupportLine,
  TSummary extends BaseSummary,
  TState extends {
    compartments: BaseCompartment<TSupport>[];
    summary: TSummary;
  },
>(
  state: TState,
  payload: {
    compartmentId: number;
    supportId: number;
    amount: number;
  },
  strategy: AllocationStrategy<TSupport, TSummary>,
  category: OperationCategory, // ✅ remplacé
) {
  const compartments = cloneCompartments(state.compartments);

  const comp = compartments.find(
    (c) => c.compartmentId === payload.compartmentId,
  );
  if (!comp) return state;

  const positiveAmount = Math.abs(payload.amount); // 🔥 CRUCIAL

  comp.supports = comp.supports.map((s) => {
    if (String(s.supportId) !== String(payload.supportId)) return s;

    const updated = recomputeManualSupport(
      s,
      positiveAmount, // 🔥 toujours positif
      strategy,
      category, // ✅
    );

    return {
      ...s,
      ...updated,
      flow: s.flow, // 🔥 ne jamais écraser
      isNew: s.isNew, // 🔥 ne jamais écraser
    };
  });

  const summary = computeManualSummary(compartments, state.summary, strategy);

  return {
    ...state,
    compartments,
    summary,
    validationErrors: [],
  };
}
