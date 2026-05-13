import { useBaseAllocationReducer } from "../OperationCore/useBaseAllocationReducer";
import { arbitrageStrategy } from "./arbitrage.strategy";
import {
  ArbitrageCompartment,
  ArbitrageState,
  ArbitrageSummary,
  ArbitrageSupportLine,
} from "./arbitrage.types";

import { cloneCompartments } from "../OperationCore/allocation.utils";
import { ArbitrageFlow } from "../OperationCore/operation.enums";
import { computeManualSummary } from "../OperationCore/operation.manualEngine";
import { OperationCategory } from "../OperationCore/operation.types";
import { resetOperationState } from "../OperationCore/operation.reset";
import { resetArbitrageSupport } from "./arbitrage.reset";

/* ============================================================
   🔥 HELPER = TON ALGO (EXTRAIT SANS MODIF)
============================================================ */

function updateCompartmentTotals(comp: ArbitrageCompartment) {
  const sources = comp.supports.filter((s) => s.flow === ArbitrageFlow.SOURCE);

  const targets = comp.supports.filter((s) => s.flow === ArbitrageFlow.TARGET);

  const totalSource = sources.reduce<number>(
    (sum, s) => sum + (s.arbitrageAmount ?? 0),
    0,
  );

  const totalTarget = targets.reduce<number>(
    (sum, s) => sum + (s.arbitrageAmount ?? 0),
    0,
  );

  comp.totalSourceAmount = totalSource;
  comp.totalTargetAmount = totalTarget;
  comp.isBalanced = Math.abs(totalSource - totalTarget) < 0.01;
}

type ArbitrageSupportForValidation = Pick<
  ArbitrageSupportLine,
  "supportId" | "arbitrageAmount" | "existingValue"
> & {
  flow?: ArbitrageSupportLine["flow"];
};

type ArbitrageCompartmentForValidation = Pick<
  ArbitrageCompartment,
  "compartmentId"
> & {
  supports: ArbitrageSupportForValidation[];
};

export function validateCompartments(
  compartments: ArbitrageCompartmentForValidation[],
): { compartmentId: number; message: string }[] {
  const errors: { compartmentId: number; message: string }[] = [];

  compartments.forEach((comp) => {
    const sources = comp.supports.filter(
      (s) => s.flow === ArbitrageFlow.SOURCE,
    );

    const targets = comp.supports.filter(
      (s) => s.flow === ArbitrageFlow.TARGET,
    );

    const totalSource = sources.reduce<number>(
      (sum, s) => sum + (s.arbitrageAmount ?? 0),
      0,
    );

    const totalTarget = targets.reduce<number>(
      (sum, s) => sum + (s.arbitrageAmount ?? 0),
      0,
    );

    // 🔴 Flow manquant (compact, évite spam)
    if (comp.supports.some((s) => !s.flow)) {
      errors.push({
        compartmentId: comp.compartmentId,
        message: "Flow manquant sur certains supports",
      });
    }

    // 🔴 Arbitrage vide → ignoré
    if (totalSource === 0 && totalTarget === 0) {
      return;
    }

    // 🔴 Règles métier (priorisées)
    if (totalSource > 0 && targets.length === 0) {
      errors.push({
        compartmentId: comp.compartmentId,
        message: "Aucun support cible",
      });
    } else if (totalSource === 0 && totalTarget > 0) {
      errors.push({
        compartmentId: comp.compartmentId,
        message: "Aucune source pour alimenter les cibles",
      });
    } else if (Math.abs(totalSource - totalTarget) > 0.01) {
      errors.push({
        compartmentId: comp.compartmentId,
        message: "Arbitrage non équilibré",
      });
    }

    // 🔴 Survente (sécurité forte)
    sources.forEach((s) => {
      const max = s.existingValue ?? 0;

      if ((s.arbitrageAmount ?? 0) > max + 0.01) {
        errors.push({
          compartmentId: comp.compartmentId,
          message: `Survente support ${s.supportId}`,
        });
      }
    });

    // 🔴 Arbitrage inutile (corrigé et safe)
    const sourceIds = new Set<number>(sources.map((s) => s.supportId));
    const targetIds = new Set<number>(targets.map((s) => s.supportId));

    const identical =
      sourceIds.size === targetIds.size &&
      sourceIds.size > 0 &&
      [...sourceIds].every((id) => targetIds.has(id)) &&
      Math.abs(totalSource - totalTarget) < 0.01;

    if (identical) {
      errors.push({
        compartmentId: comp.compartmentId,
        message: "Arbitrage inutile (aucun changement)",
      });
    }
  });

  return errors;
}

function finalizeState(
  state: ArbitrageState,
  compartments: ArbitrageCompartment[],
  summary: ArbitrageSummary,
): ArbitrageState {
  compartments.forEach(updateCompartmentTotals);

  const validationErrors = validateCompartments(compartments).map(
    (e) => e.message,
  );

  return {
    ...state,
    compartments,
    summary,
    validationErrors,
  };
}

function runEquilibrate(
  compartments: ArbitrageCompartment[],
  compartmentId: number,
) {
  const comp = compartments.find((c) => c.compartmentId === compartmentId);
  if (!comp) return;

  const sources = comp.supports.filter(
    (s: ArbitrageSupportLine) => s.flow === ArbitrageFlow.SOURCE,
  );

  const targets = comp.supports.filter(
    (s: ArbitrageSupportLine) => s.flow === ArbitrageFlow.TARGET,
  );

  const totalSource = sources.reduce(
    (sum: number, s: ArbitrageSupportLine) => sum + (s.arbitrageAmount ?? 0),
    0,
  );

  if (targets.length === 0 || totalSource === 0) return;

  const locked = targets.filter((t: ArbitrageSupportLine) => t.isLocked);
  const unlocked = targets.filter((t: ArbitrageSupportLine) => !t.isLocked);

  const lockedTotal = locked.reduce(
    (sum: number, t: ArbitrageSupportLine) => sum + (t.arbitrageAmount ?? 0),
    0,
  );

  let remaining = totalSource - lockedTotal;
  if (remaining < 0) remaining = 0;

  if (targets.length === 1) {
    const target = targets[0];
    const nav = target.nav ?? 1;
    const shares = totalSource / nav;

    comp.supports = comp.supports.map((s: ArbitrageSupportLine) =>
      s.supportId === target.supportId && s.flow === ArbitrageFlow.TARGET
        ? {
            ...s,
            arbitrageAmount: totalSource,
            arbitrageShares: shares,
            newTotalShares: s.existingShares + shares,
            newTotalValue: (s.existingShares + shares) * nav,
          }
        : s,
    );
  } else {
    const perTarget = unlocked.length > 0 ? remaining / unlocked.length : 0;

    comp.supports = comp.supports.map((s: ArbitrageSupportLine) => {
      if (s.flow !== ArbitrageFlow.TARGET) return s;
      if (s.isLocked) return s;

      const nav = s.nav ?? 1;
      const shares = perTarget / nav;

      return {
        ...s,
        arbitrageAmount: perTarget,
        arbitrageShares: shares,
        newTotalShares: s.existingShares + shares,
        newTotalValue: (s.existingShares + shares) * nav,
      };
    });
  }

  // 🔒 Filet de sécurité: impose strictement TOTAL TARGET = TOTAL SOURCE
  const updatedTargets = comp.supports.filter(
    (s: ArbitrageSupportLine) => s.flow === ArbitrageFlow.TARGET,
  );

  const totalTarget = updatedTargets.reduce(
    (sum: number, t: ArbitrageSupportLine) => sum + (t.arbitrageAmount ?? 0),
    0,
  );

  const diff = totalSource - totalTarget;
  if (Math.abs(diff) > 0.01 && updatedTargets.length > 0) {
    const adjustableTarget =
      updatedTargets.find((t: ArbitrageSupportLine) => !t.isLocked) ??
      updatedTargets[0];

    comp.supports = comp.supports.map((s: ArbitrageSupportLine) => {
      if (
        s.flow !== ArbitrageFlow.TARGET ||
        s.supportId !== adjustableTarget.supportId
      ) {
        return s;
      }

      const nav = s.nav ?? 1;
      const nextAmount = Math.max(0, (s.arbitrageAmount ?? 0) + diff);
      const nextShares = nextAmount / nav;

      return {
        ...s,
        arbitrageAmount: nextAmount,
        arbitrageShares: nextShares,
        newTotalShares: s.existingShares + nextShares,
        newTotalValue: (s.existingShares + nextShares) * nav,
      };
    });
  }
}

function applyAllInOnCompartment(comp: ArbitrageCompartment): boolean {
  const targets = comp.supports.filter(
    (s: ArbitrageSupportLine) => s.flow === ArbitrageFlow.TARGET,
  );

  if (!targets.length) return false;

  const targetIds = new Set<number>(targets.map((t) => t.supportId));

  comp.supports = comp.supports.map((s: ArbitrageSupportLine) => {
    if (s.flow === ArbitrageFlow.TARGET) {
      return {
        ...s,
        isLocked: false,
        arbitrageAmount: 0,
        arbitrageShares: 0,
        newTotalShares: s.existingShares,
        newTotalValue: s.existingValue,
      };
    }

    const isSourceLike = s.flow == null || s.flow === ArbitrageFlow.SOURCE;
    if (!isSourceLike) return s;

    // Ne pas vendre un support présent dans les cibles du même compartiment.
    if (targetIds.has(s.supportId)) {
      return {
        ...s,
        flow: ArbitrageFlow.SOURCE,
        arbitrageAmount: 0,
        arbitrageShares: 0,
        newTotalShares: s.existingShares,
        newTotalValue: s.existingValue,
      };
    }

    const nav = s.nav ?? 0;
    const amount = s.existingValue ?? 0;
    const shares = nav > 0 ? Math.min(s.existingShares, amount / nav) : 0;

    return {
      ...s,
      flow: ArbitrageFlow.SOURCE,
      arbitrageAmount: amount,
      arbitrageShares: shares,
      newTotalShares: Math.max(0, s.existingShares - shares),
      newTotalValue: Math.max(0, (s.existingShares - shares) * (nav || 1)),
    };
  });

  return true;
}

/* ============================================================
   HOOK
============================================================ */

export function useArbitrageReducer(initialState: ArbitrageState) {
  return useBaseAllocationReducer(
    initialState,
    OperationCategory.ARBITRAGE,
    arbitrageStrategy,

    (state, action) => {
      switch (action.type) {
        /* ============================================
           SOURCE
        ============================================ */
        case "SET_SOURCE_AMOUNT": {
          const { compartmentId, supportId, amount } = action.payload;
          const compartments = cloneCompartments(state.compartments);
          const comp = compartments.find(
            (c) => c.compartmentId === compartmentId,
          );
          if (!comp) return state;

          if (!amount) {
            const reset = resetOperationState(
              state.compartments,
              state.summary,
              { resetSupport: resetArbitrageSupport },
            );

            return {
              ...state,
              ...reset,
              validationErrors: [],
            };
          }

          comp.supports = comp.supports.map((s) => {
            if (
              s.supportId !== supportId ||
              (s.flow != null && s.flow !== ArbitrageFlow.SOURCE)
            ) {
              return s;
            }

            const nav = s.nav ?? 0;
            const shares = nav > 0 ? amount / nav : 0;

            return {
              ...s,
              arbitrageAmount: amount,
              arbitrageShares: shares,
              remainingShares: s.existingShares - shares,
              remainingValue: (s.existingShares - shares) * nav,
              flow: ArbitrageFlow.SOURCE,
            };
          });

          runEquilibrate(compartments, compartmentId);

          const summary = computeManualSummary(
            compartments,
            state.summary,
            arbitrageStrategy,
          );
          return finalizeState(state, compartments, summary);
        }

        /* ============================================
           TARGET
        ============================================ */
        case "SET_TARGET_WEIGHT": {
          const { compartmentId, supportId, weight } = action.payload;

          const compartments = cloneCompartments(state.compartments);

          const comp = compartments.find(
            (c) => c.compartmentId === compartmentId,
          );
          if (!comp) return state;

          comp.supports = comp.supports.map((s) => {
            if (s.supportId !== supportId || s.flow !== ArbitrageFlow.TARGET)
              return s;

            const nav = s.nav ?? 1;
            const shares = weight / nav;

            return {
              ...s,
              arbitrageAmount: weight,
              arbitrageShares: shares,
              newTotalShares: s.existingShares + shares,
              newTotalValue: (s.existingShares + shares) * nav,
              flow: ArbitrageFlow.TARGET,
              isLocked: true,
            };
          });

          runEquilibrate(compartments, compartmentId);

          const summary = computeManualSummary(
            compartments,
            state.summary,
            arbitrageStrategy,
          );

          return finalizeState(state, compartments, summary);
        }

        /* ============================================
           ADD TARGET
        ============================================ */
        case "ADD_TARGET_SUPPORT": {
          const { support, compartmentId, nav, navDate } = action.payload;

          const compartments = cloneCompartments(state.compartments);

          const comp = compartments.find(
            (c) => c.compartmentId === compartmentId,
          );
          if (!comp) return state;

          const targetExists = comp.supports.some(
            (s) =>
              s.supportId === support.id && s.flow === ArbitrageFlow.TARGET,
          );
          if (targetExists) return state;

          const resolvedNav = nav ?? support.lastValuationAmount ?? 0;
          const safeNav = resolvedNav > 0 ? resolvedNav : 1;

          const isoDate = new Date(
            navDate ?? support.lastValuationDate ?? new Date(),
          ).toISOString();

          const newSupport: ArbitrageSupportLine = {
            compartmentId,
            supportId: support.id,
            supportName: support.label,
            isin: support.isin,

            nav: safeNav,
            navDate: isoDate,

            existingShares: 0,
            existingValue: 0,

            flow: ArbitrageFlow.TARGET,

            arbitrageAmount: 0,
            arbitrageShares: 0,

            newTotalShares: 0,
            newTotalValue: 0,

            newWeight: 0,
            isNew: true,
          };

          comp.supports = [...comp.supports, newSupport];

          runEquilibrate(compartments, compartmentId);

          const summary = computeManualSummary(
            compartments,
            state.summary,
            arbitrageStrategy,
          );

          return finalizeState(state, compartments, summary);
        }

        /* ============================================
           REMOVE TARGET
        ============================================ */
        case "REMOVE_TARGET_SUPPORT": {
          const { compartmentId, supportId } = action.payload;

          const compartments = cloneCompartments(state.compartments);

          const comp = compartments.find(
            (c) => c.compartmentId === compartmentId,
          );
          if (!comp) return state;

          comp.supports = comp.supports.filter(
            (s) =>
              !(s.supportId === supportId && s.flow === ArbitrageFlow.TARGET),
          );

          runEquilibrate(compartments, compartmentId);

          const summary = computeManualSummary(
            compartments,
            state.summary,
            arbitrageStrategy,
          );

          return finalizeState(state, compartments, summary);
        }

        /* ============================================
           EQUILIBRATE (MANUEL)
        ============================================ */
        case "EQUILIBRATE_TARGETS": {
          const { compartmentId } = action.payload;

          const compartments = cloneCompartments(state.compartments);

          runEquilibrate(compartments, compartmentId);

          const summary = computeManualSummary(
            compartments,
            state.summary,
            arbitrageStrategy,
          );

          return finalizeState(state, compartments, summary);
        }

        case "ARBITRATE_ALL_IN_COMPARTMENT": {
          const { compartmentId } = action.payload;

          const compartments = cloneCompartments(state.compartments);
          const comp = compartments.find(
            (c) => c.compartmentId === compartmentId,
          );
          if (!comp) return state;

          const applied = applyAllInOnCompartment(comp);
          if (!applied) {
            return {
              ...state,
              validationErrors: [
                "Ajoute au moins un support cible avant d'arbitrer 100%.",
              ],
            };
          }

          runEquilibrate(compartments, compartmentId);

          const summary = computeManualSummary(
            compartments,
            state.summary,
            arbitrageStrategy,
          );

          return finalizeState(state, compartments, summary);
        }

        case "ARBITRATE_ALL_IN_VISIBLE_COMPARTMENTS": {
          const { compartmentIds } = action.payload as {
            compartmentIds: number[];
          };

          const compartments = cloneCompartments(state.compartments);
          let appliedCount = 0;

          compartmentIds.forEach((id) => {
            const comp = compartments.find((c) => c.compartmentId === id);
            if (!comp) return;

            const applied = applyAllInOnCompartment(comp);
            if (!applied) return;

            runEquilibrate(compartments, id);
            appliedCount += 1;
          });

          if (appliedCount === 0) {
            return {
              ...state,
              validationErrors: [
                "Aucun compartiment visible n'a de support cible.",
              ],
            };
          }

          const summary = computeManualSummary(
            compartments,
            state.summary,
            arbitrageStrategy,
          );

          return finalizeState(state, compartments, summary);
        }

        /* ============================================
           LOCK
        ============================================ */
        case "TOGGLE_TARGET_LOCK": {
          const { compartmentId, supportId } = action.payload;

          const compartments = cloneCompartments(state.compartments);

          const comp = compartments.find(
            (c) => c.compartmentId === compartmentId,
          );
          if (!comp) return state;

          comp.supports = comp.supports.map((s) =>
            s.supportId === supportId && s.flow === ArbitrageFlow.TARGET
              ? { ...s, isLocked: !s.isLocked }
              : s,
          );

          runEquilibrate(compartments, compartmentId);

          const summary = computeManualSummary(
            compartments,
            state.summary,
            arbitrageStrategy,
          );

          return finalizeState(state, compartments, summary);
        }

        case "RESET_OPERATION": {
          const compartments = cloneCompartments(state.compartments);

          compartments.forEach((comp) => {
            comp.supports = comp.supports.map((s) => ({
              ...s,
              arbitrageAmount: 0,
              arbitrageShares: 0,
              newTotalShares: s.existingShares,
              newTotalValue: s.existingValue,
              isLocked: false,
              newWeight: 0,
            }));
          });

          return {
            ...state,
            compartments,
            summary: {
              ...state.summary,
              totalAmount: 0,
            },
            validationErrors: [],
          };
        }

        case "SET_ARBITRAGE_AMOUNT": {
          const { amount, compartmentId } = action.payload;

          const compartments = cloneCompartments(state.compartments);

          /* =========================================================
     🔥 1. VALEUR TOTALE CONTRAT
  ========================================================= */

          const totalContractValue = compartments.reduce(
            (sum, c) =>
              sum +
              c.supports.reduce((s, sup) => s + (sup.existingValue ?? 0), 0),
            0,
          );

          /* =========================================================
     🔥 2. CIBLES (GLOBAL vs COMPARTMENT)
  ========================================================= */

          const comps =
            compartmentId != null
              ? compartments.filter((c) => c.compartmentId === compartmentId)
              : compartments;

          /* =========================================================
     🔥 3. DISTRIBUTION
  ========================================================= */

          comps.forEach((comp) => {
            if (!comp.supports.length) return;

            const compartmentValue = comp.supports.reduce(
              (sum, s) => sum + (s.existingValue ?? 0),
              0,
            );

            /* =========================
       🔥 ALLOCATION PAR COMPARTIMENT
    ========================= */

            const compartmentAllocation =
              compartmentId != null
                ? amount // mode compartiment
                : totalContractValue > 0
                  ? (amount * compartmentValue) / totalContractValue
                  : 0;

            /* =========================
       🔥 SOURCE DETECTION
    ========================= */

            const hasSource = comp.supports.some(
              (s) => s.flow === ArbitrageFlow.SOURCE,
            );

            const sources = hasSource
              ? comp.supports.filter((s) => s.flow === ArbitrageFlow.SOURCE)
              : comp.supports.map((s) => ({
                  ...s,
                  flow: ArbitrageFlow.SOURCE,
                }));

            if (!hasSource) {
              comp.supports = sources;
            }

            const totalSourceValue = sources.reduce(
              (sum, s) => sum + (s.existingValue ?? 0),
              0,
            );

            if (totalSourceValue === 0) return;

            /* =========================
       🔥 DISTRIBUTION SOURCE
    ========================= */

            comp.supports = comp.supports.map((s) => {
              if (s.flow !== ArbitrageFlow.SOURCE) return s;

              const weight =
                totalSourceValue > 0
                  ? (s.existingValue ?? 0) / totalSourceValue
                  : 0;

              const sourceAmount = compartmentAllocation * weight;

              const nav = s.nav ?? 1;
              const shares = sourceAmount / nav;

              return {
                ...s,
                arbitrageAmount: sourceAmount,
                arbitrageShares: shares,
                newTotalShares: s.existingShares - shares,
                newTotalValue: (s.existingShares - shares) * nav,
                flow: ArbitrageFlow.SOURCE,
              };
            });

            /* =========================
       🔥 EQUILIBRAGE TARGET
    ========================= */

            runEquilibrate(compartments, comp.compartmentId);
          });

          /* =========================================================
     🔥 4. SUMMARY
  ========================================================= */

          const summary = computeManualSummary(
            compartments,
            state.summary,
            arbitrageStrategy,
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
