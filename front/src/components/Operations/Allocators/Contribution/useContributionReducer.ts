import { cloneCompartments } from "../OperationCore/allocation.utils";
import { OperationFlow } from "../OperationCore/operation.enums";
import { applyManualSupportUpdate } from "../OperationCore/operation.manual.helpers";
import { computeManualSummary } from "../OperationCore/operation.manualEngine";
import { resetOperationState } from "../OperationCore/operation.reset";
import { OperationCategory } from "../OperationCore/operation.types";
import { useBaseAllocationReducer } from "../OperationCore/useBaseAllocationReducer";
import { resetContributionSupport } from "./contribution.reset";
import { contributionStrategy } from "./contribution.strategy";
import {
  ContributionState,
  ContributionSupportLine,
} from "./contribution.types";

/* ============================================================
   SUPPORT ROW BUILDER
============================================================ */

function buildContributionSupportRow(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  support: Record<string, any>,
  compartmentId: number,
): ContributionSupportLine {
  const nav =
    support.lastNav ??
    support.lastValuationAmount ??
    support.nav ??
    support.price ??
    0;

  const navDate =
    support.lastNavDate ??
    support.lastValuationDate ??
    new Date().toISOString();

  return {
    supportId: support.id,
    compartmentId,
    supportName: support.label,
    isin: support.isin ?? "",

    nav,
    navDate,

    initialShares: 0,
    initialValue: 0,

    existingShares: 0,
    existingValue: 0,

    contributionAmount: 0,
    contributionShares: 0,

    newTotalShares: 0,
    newTotalValue: 0,

    newWeight: 0,
    flow: OperationFlow.NEW,
    isNew: true,
  };
}

/* ============================================================
   HOOK
============================================================ */

export function useContributionReducer(initialState: ContributionState) {
  return useBaseAllocationReducer(
    initialState,
    OperationCategory.INVEST,
    contributionStrategy,

    (state, action, engine) => {
      switch (action.type) {
        /* ============================================
           MODE MANUEL
        ============================================ */
        case "SET_SUPPORT_AMOUNT":
          return applyManualSupportUpdate(
            state,
            action.payload,
            contributionStrategy,
            OperationCategory.INVEST,
          );

        /* ============================================
           MODE AUTO
        ============================================ */
        case "SET_TOTAL_AMOUNT": {
          const { amount, selectedCompartmentId } = action.payload;

          /* ===============================
     RESET CLEAN
  =============================== */

          const resetCompartments = cloneCompartments(state.compartments).map(
            (c) => ({
              ...c,
              supports: c.supports.map((s) => ({
                ...s,
                contributionAmount: 0,
                contributionShares: 0,
                newTotalShares: s.existingShares,
                newTotalValue: s.existingValue,
                isNew: false,
                newWeight: 0, // 🔥 IMPORTANT
              })),
            }),
          );

          /* ===============================
     🔥 INITIALISATION DES WEIGHTS
  =============================== */

          const initializeWeights = (
            compartments: typeof resetCompartments,
          ) => {
            return compartments.map((c) => {
              const supports = c.supports;

              if (!supports.length) return c;

              const weight = 100 / supports.length;

              return {
                ...c,
                supports: supports.map((s) => ({
                  ...s,
                  newWeight:
                    s.newWeight && s.newWeight > 0 ? s.newWeight : weight,
                })),
              };
            });
          };

          const preparedCompartments = initializeWeights(resetCompartments);

          /* ===============================
     MODE COMPARTMENT
  =============================== */

          if (selectedCompartmentId !== undefined) {
            const result = engine.compute({
              category: OperationCategory.INVEST,
              compartments: preparedCompartments,
              summary: {
                ...state.summary,
                totalAmount: amount,
              },
              scope: "COMPARTMENT",
              selectedCompartmentId,
            });

            return {
              ...state,
              compartments: result.compartments,
              summary: {
                ...state.summary,
                totalAmount: amount,
                totalShares: result.summary.totalShares,
                totalValue: result.summary.totalValue,
              },
              validationErrors: result.validationErrors ?? [],
            };
          }

          /* ===============================
     MODE GLOBAL
  =============================== */

          /* ===============================
   MODE GLOBAL (CORRIGÉ & TYPÉ)
=============================== */

          const totalContractValue: number = resetCompartments.reduce(
            (sum: number, c) =>
              sum +
              c.supports.reduce(
                (s: number, sup: ContributionSupportLine) =>
                  s + (sup.existingValue ?? 0),
                0,
              ),
            0,
          );

          type CompartmentWithAllocation =
            (typeof resetCompartments)[number] & {
              _allocatedAmount: number;
            };

          const compartmentsWithWeights: CompartmentWithAllocation[] =
            resetCompartments.map((c) => {
              const compartmentValue: number = c.supports.reduce(
                (sum: number, s: ContributionSupportLine) =>
                  sum + (s.existingValue ?? 0),
                0,
              );

              const weight: number =
                totalContractValue > 0
                  ? compartmentValue / totalContractValue
                  : 0;

              const allocatedAmount: number = amount * weight;

              return {
                ...c,
                _allocatedAmount: allocatedAmount,
              };
            });

          /* ===============================
   DISTRIBUTION PAR COMPARTIMENT
=============================== */

          const updatedCompartments = compartmentsWithWeights.map(
            (c: CompartmentWithAllocation) => {
              const supports: ContributionSupportLine[] = c.supports;

              if (!supports.length) return c;

              const weightPerSupport: number = 100 / supports.length;

              const compartmentForCompute = {
                ...c,
                supports: supports.map(
                  (s: ContributionSupportLine): ContributionSupportLine => ({
                    ...s,
                    newWeight:
                      s.newWeight && s.newWeight > 0
                        ? s.newWeight
                        : weightPerSupport,
                  }),
                ),
              };

              const result = engine.compute({
                category: OperationCategory.INVEST,
                compartments: [compartmentForCompute],
                summary: {
                  ...state.summary,
                  totalAmount: c._allocatedAmount,
                },
                scope: "COMPARTMENT" as const,
                selectedCompartmentId: c.compartmentId,
              });

              return result.compartments[0];
            },
          );

          /* ===============================
   SUMMARY GLOBAL
=============================== */

          const totalShares: number = updatedCompartments.reduce(
            (sum: number, c) =>
              sum +
              c.supports.reduce(
                (s: number, sup: ContributionSupportLine) =>
                  s + (sup.newTotalShares ?? 0),
                0,
              ),
            0,
          );

          const totalValue: number = updatedCompartments.reduce(
            (sum: number, c) =>
              sum +
              c.supports.reduce(
                (s: number, sup: ContributionSupportLine) =>
                  s + (sup.newTotalValue ?? 0),
                0,
              ),
            0,
          );

          if (!amount) {
            const reset = resetOperationState(
              state.compartments,
              state.summary,
              { resetSupport: resetContributionSupport },
            );

            return {
              ...state,
              ...reset,
              validationErrors: [],
            };
          }

          return {
            ...state,
            compartments: updatedCompartments,
            summary: {
              ...state.summary,
              totalAmount: amount,
              totalShares,
              totalValue,
            },
            validationErrors: [],
          };
        }

        /* ============================================
           ADD SUPPORT
        ============================================ */
        case "ADD_SUPPORT": {
          const { compartmentId, support } = action.payload;

          const compartments = cloneCompartments(state.compartments);

          const comp = compartments.find(
            (c) => c.compartmentId === compartmentId,
          );
          if (!comp) return state;

          if (comp.supports.some((s) => s.supportId === support.id)) {
            return state;
          }

          const newSupport: ContributionSupportLine = {
            ...buildContributionSupportRow(support, compartmentId),

            existingShares: 0,
            existingValue: 0,

            contributionAmount: 0,
            contributionShares: 0,

            newTotalShares: 0,
            newTotalValue: 0,

            newWeight: 0,

            flow: OperationFlow.NEW,
            isNew: true,
          };

          comp.supports = [...comp.supports, newSupport];

          const summary = computeManualSummary(
            compartments,
            state.summary,
            contributionStrategy,
          );

          return {
            ...state,
            compartments,
            summary,
          };
        }

        /* ============================================
           REMOVE SUPPORT
        ============================================ */
        case "REMOVE_SUPPORT": {
          const { compartmentId, supportId } = action.payload;

          const compartments = cloneCompartments(state.compartments);

          const comp = compartments.find(
            (c) => c.compartmentId === compartmentId,
          );
          if (!comp) return state;

          comp.supports = comp.supports.filter(
            (s) => s.supportId !== supportId,
          );

          const summary = computeManualSummary(
            compartments,
            state.summary,
            contributionStrategy,
          );

          return {
            ...state,
            compartments,
            summary,
          };
        }

        default:
          return null;
      }
    },
  );
}
