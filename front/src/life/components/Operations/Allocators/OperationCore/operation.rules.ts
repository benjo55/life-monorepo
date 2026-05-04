import { OperationMode, OperationFlow } from "./operation.enums";
import { OperationCategory } from "./operation.types";

/* =========================================================
   CORE HELPER
========================================================= */

export function isCompartmentInvested(comp: any): boolean {
  return comp.supports?.some(
    (s: any) => (s.existingValue ?? 0) > 0 || (s.existingShares ?? 0) > 0,
  );
}

/* =========================================================
   COMPARTMENT SELECTABILITY
========================================================= */

export function isCompartmentSelectable(
  currentValue: number,
  operationMode: OperationMode,
): boolean {
  if (operationMode === OperationMode.MANUAL) return true;
  return (currentValue ?? 0) > 0;
}

/* =========================================================
   CATEGORY RULES
========================================================= */

export function requiresInvestedOnly(category: OperationCategory) {
  switch (category) {
    case OperationCategory.DIVEST:
    case OperationCategory.ARBITRAGE:
      return true;

    case OperationCategory.INVEST:
    case OperationCategory.OTHER:
    default:
      return false;
  }
}

/* =========================================================
   MAIN VISIBILITY RULE (🔥 SOURCE OF TRUTH)
========================================================= */

export function shouldDisplayCompartment(
  comp: any,
  {
    category,
    mode,
  }: {
    category: OperationCategory;
    mode: OperationMode;
  },
): boolean {
  const invested = isCompartmentInvested(comp);

  /* ================= MANUAL ================= */
  if (mode === OperationMode.MANUAL) {
    // INVEST → tous visibles
    if (category === OperationCategory.INVEST) return true;

    // autres → seulement investis
    return invested;
  }

  /* ================= GLOBAL / COMPARTMENT ================= */
  if (requiresInvestedOnly(category)) {
    return invested;
  }

  // INVEST → uniquement investis hors manual
  return invested;
}

/* =========================================================
   SUPPORT SPLIT
========================================================= */

export function isExistingSupport(flow?: OperationFlow) {
  return flow === OperationFlow.EXISTING;
}

export function isNewSupport(flow?: OperationFlow) {
  return flow === OperationFlow.NEW;
}
