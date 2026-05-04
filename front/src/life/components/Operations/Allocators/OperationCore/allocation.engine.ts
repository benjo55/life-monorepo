import { AllocationContext } from "./allocation.context";
import { AllocationStrategy } from "./allocation.strategy";
import {
  BaseSupportLine,
  BaseCompartment,
  BaseSummary,
} from "./operation.types";

/* ============================================================
   Allocation Result
============================================================ */

export interface AllocationResult<
  TSupport extends BaseSupportLine,
  TCompartment extends BaseCompartment<TSupport>,
  TSummary extends BaseSummary,
> {
  compartments: TCompartment[];
  summary: TSummary;
  validationErrors: string[];
}

/* ============================================================
   Engine
============================================================ */

export function createAllocationEngine<
  TSupport extends BaseSupportLine,
  TCompartment extends BaseCompartment<TSupport>,
  TSummary extends BaseSummary,
>(strategy: AllocationStrategy<TSupport, TSummary>) {
  function compute(
    context: AllocationContext<TSupport, TCompartment, TSummary> & {
      scope?: "GLOBAL" | "COMPARTMENT";
      selectedCompartmentId?: number;
    },
  ): AllocationResult<TSupport, TCompartment, TSummary> {
    const totalAmount = context.summary.totalAmount;

    /* ===============================
       RESOLVE COMPARTMENTS
    =============================== */

    const compartments =
      context.groups?.flatMap((g) => g.compartments) ?? context.compartments;

    /* ===============================
       SCOPE RESOLUTION
    =============================== */

    const scopedCompartments =
      context.scope === "COMPARTMENT" && context.selectedCompartmentId != null
        ? compartments.filter(
            (c) => c.compartmentId === context.selectedCompartmentId,
          )
        : compartments;

    /* ===============================
       NORMALIZE WEIGHTS (CRITICAL FIX)
    =============================== */

    const totalWeight = scopedCompartments
      .flatMap((c) => c.supports)
      .reduce((sum, s) => sum + (s.newWeight ?? 0), 0);

    /* ===============================
       SUPPORT COMPUTATION
    =============================== */

    const updatedCompartments: TCompartment[] = compartments.map(
      (compartment) => {
        const isActiveScope =
          context.scope !== "COMPARTMENT" ||
          context.selectedCompartmentId == null ||
          compartment.compartmentId === context.selectedCompartmentId;

        const updatedSupports = compartment.supports.map((support) => {
          /* ===============================
             EFFECTIVE AMOUNT
          =============================== */

          const effectiveTotalAmount = isActiveScope ? totalAmount : 0;

          /* ===============================
             NORMALIZED WEIGHT
          =============================== */

          const normalizedWeight =
            totalWeight > 0 ? (support.newWeight / totalWeight) * 100 : 0;

          /* ===============================
             AMOUNT DELTA
          =============================== */

          const amountDelta = strategy.computeAmountDelta
            ? strategy.computeAmountDelta(support, effectiveTotalAmount)
            : (normalizedWeight / 100) * effectiveTotalAmount;

          /* ===============================
             SUPPORT COMPUTATION
          =============================== */

          return strategy.computeSupport(support, {
            category: context.category,
            amountDelta,
          });
        });

        return {
          ...compartment,
          supports: updatedSupports,
        } as TCompartment;
      },
    );

    /* ===============================
       SUMMARY COMPUTATION
    =============================== */

    const allSupports = updatedCompartments.flatMap((c) => c.supports);

    const summaryFields = allSupports.map((s) => strategy.getSummaryFields(s));

    const totalShares = summaryFields.reduce(
      (sum, f) => sum + (f.shares ?? 0),
      0,
    );

    const totalValue = summaryFields.reduce(
      (sum, f) => sum + (f.value ?? 0),
      0,
    );

    const updatedSummary: TSummary = {
      ...context.summary,
      totalShares,
      totalValue,
    };

    /* ===============================
       VALIDATION
    =============================== */

    const validationErrors =
      strategy.validate?.({
        ...context,
        compartments: updatedCompartments,
        summary: updatedSummary,
      }) ?? [];

    /* ===============================
       RETURN
    =============================== */

    return {
      compartments: updatedCompartments,
      summary: updatedSummary,
      validationErrors,
    };
  }

  return {
    compute,
  };
}
