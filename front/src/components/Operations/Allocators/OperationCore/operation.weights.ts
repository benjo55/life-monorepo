// Allocators/OperationCore/operation.weights.ts

import { BaseCompartment, BaseSupportLine } from "./operation.types";

export function applyProportionalWeights<
  TSupport extends BaseSupportLine,
  TCompartment extends BaseCompartment<TSupport>,
>(
  compartments: TCompartment[],
  selectedCompartmentId?: number,
): TCompartment[] {
  if (!compartments.length) return compartments;

  /* =========================================================
     CAS 1 — COMPARTIMENT SÉLECTIONNÉ
  ========================================================= */

  if (selectedCompartmentId !== undefined) {
    return compartments.map((comp) => {
      if (comp.compartmentId !== selectedCompartmentId) {
        return {
          ...comp,
          supports: comp.supports.map((s) => ({
            ...s,
            newWeight: 0,
          })),
        };
      }

      const totalValue = comp.supports.reduce(
        (sum, s) => sum + s.existingValue,
        0,
      );

      return {
        ...comp,
        supports: comp.supports.map((s) => ({
          ...s,
          newWeight:
            totalValue === 0 ? 0 : (s.existingValue / totalValue) * 100,
        })),
      };
    });
  }

  /* =========================================================
     CAS 2 — GLOBAL
  ========================================================= */

  const totalValue = compartments
    .flatMap((c) => c.supports)
    .reduce((sum, s) => sum + s.existingValue, 0);

  return compartments.map((comp) => ({
    ...comp,
    supports: comp.supports.map((s) => ({
      ...s,
      newWeight: totalValue === 0 ? 0 : (s.existingValue / totalValue) * 100,
    })),
  }));
}
