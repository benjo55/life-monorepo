import { OperationMode } from "./operation.enums";
import { shouldDisplayCompartment } from "./operation.rules";
import { OperationCategory } from "./operation.types";

/* =========================================================
   HELPERS MÉTIER
========================================================= */

const isCompartmentInvested = (comp: any): boolean => {
  return comp.supports?.some(
    (s: any) => (s.existingValue ?? 0) > 0 || (s.existingShares ?? 0) > 0,
  );
};

/* =========================================================
   MAIN FUNCTION
========================================================= */

export function getVisibleCompartments(
  compartments: any[],
  {
    category,
    operationMode,
    selectedCompartmentId,
  }: {
    category: OperationCategory;
    operationMode: OperationMode;
    selectedCompartmentId?: number;
  },
) {
  if (selectedCompartmentId != null) {
    return compartments.filter(
      (c) =>
        c.compartmentId === selectedCompartmentId && isCompartmentInvested(c),
    );
  }

  return compartments.filter((c) =>
    shouldDisplayCompartment(c, {
      category,
      mode: operationMode,
    }),
  );
}
