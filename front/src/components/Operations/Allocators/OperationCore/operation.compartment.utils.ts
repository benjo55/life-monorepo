import { OperationMode } from "./operation.enums";
import { shouldDisplayCompartment } from "./operation.rules";
import { OperationCategory } from "./operation.types";

interface InvestedSupportLike {
  existingValue?: number;
  existingShares?: number;
}

interface InvestedCompartmentLike<TSupport extends InvestedSupportLike> {
  compartmentId: number;
  supports?: TSupport[];
}

/* =========================================================
   HELPERS MÉTIER
========================================================= */

const isCompartmentInvested = <TSupport extends InvestedSupportLike>(
  comp: InvestedCompartmentLike<TSupport>,
): boolean => {
  return (
    comp.supports?.some(
      (s) => (s.existingValue ?? 0) > 0 || (s.existingShares ?? 0) > 0,
    ) ?? false
  );
};

/* =========================================================
   MAIN FUNCTION
========================================================= */

export function getVisibleCompartments<
  TSupport extends InvestedSupportLike,
  TCompartment extends InvestedCompartmentLike<TSupport>,
>(
  compartments: TCompartment[],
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
