import Compartment from "../../../../entities/Compartment";
import { OperationSupportAllocation } from "../../../../entities/OperationSupportAllocation";

/**
 * Prorata GLOBAL
 */
export const computeGlobalProrata = (
  compartments: Compartment[],
  requestedAmount: number
): OperationSupportAllocation[] => {
  if (!compartments?.length || requestedAmount <= 0)
    return [];

  const totalValue = compartments.reduce(
    (sum, c) => sum + (c.currentValue ?? 0),
    0
  );

  if (!totalValue) return [];

  return compartments.flatMap((compartment) => {
    const compartmentRatio =
      (compartment.currentValue ?? 0) / totalValue;

    const compartmentWithdrawal =
      requestedAmount * compartmentRatio;

    const supports = compartment.supports ?? [];

    const totalSupportValue = supports.reduce(
      (sum, s) => sum + (s.currentAmount ?? 0),
      0
    );

    return supports.map((s) => {
      const supportRatio =
        totalSupportValue > 0
          ? (s.currentAmount ?? 0) / totalSupportValue
          : 0;

      return {
        supportId: s.supportId,
        compartmentId: compartment.id,

        amount: compartmentWithdrawal * supportRatio,

        // 🔥 IMPORTANT
        currentAmount: s.currentAmount ?? 0,
        currentShares: s.currentShares ?? 0,

        support: s.support,
      } as OperationSupportAllocation;
    });
  });
};

/**
 * Prorata par compartiment unique
 */
export const computeCompartmentProrata = (
  compartments: Compartment[],
  compartmentId: number,
  requestedAmount: number
): OperationSupportAllocation[] => {
  const compartment = compartments.find(
    (c) => c.id === compartmentId
  );

  if (!compartment || requestedAmount <= 0)
    return [];

  const supports = compartment.supports ?? [];

  const totalSupportValue = supports.reduce(
    (sum, s) => sum + (s.currentAmount ?? 0),
    0
  );

  if (!totalSupportValue) return [];

  return supports.map((s) => {
    const ratio =
      (s.currentAmount ?? 0) / totalSupportValue;

    return {
      supportId: s.supportId,
      compartmentId: compartment.id,

      amount: requestedAmount * ratio,

      currentAmount: s.currentAmount ?? 0,
      currentShares: s.currentShares ?? 0,

      support: s.support,
    } as OperationSupportAllocation;
  });
};


export const computeSupportWithdrawal = (
  compartments: Compartment[],
  supportId: number,
  requestedAmount: number
): OperationSupportAllocation[] => {
  if (!requestedAmount || requestedAmount <= 0)
    return [];

  for (const compartment of compartments) {
    const supports = compartment.supports ?? [];

    const support = supports.find(
      (s) => s.supportId === supportId
    );

    if (support) {
      const currentAmount =
        support.currentAmount ?? 0;

      if (
        requestedAmount > currentAmount ||
        currentAmount - requestedAmount < 50
      ) {
        return [];
      }

      return [
        {
          supportId,
          compartmentId: compartment.id,

          amount: requestedAmount,

          currentAmount: support.currentAmount ?? 0,
          currentShares: support.currentShares ?? 0,

          support: support.support,
        } as OperationSupportAllocation,
      ];
    }
  }

  return [];
};

export const computeAmountFromPercentage = (
  percentage: number,
  contractCurrentValue: number
): number => {
  if (percentage <= 0 || percentage >= 100)
    return 0;

  return (
    (percentage / 100) *
    contractCurrentValue
  );
};

export const computeAmountFromShares = (
  shares: number,
  nav: number
): number => {
  return shares * nav;
};

export const computeSharesFromAmount = (
  amount: number,
  nav: number
): number => {
  return nav > 0 ? amount / nav : 0;
};

export const computeAfterValues = (
  beforeAmount: number,
  beforeShares: number,
  withdrawalAmount: number,
  withdrawalShares: number
) => {
  return {
    afterAmount: beforeAmount - withdrawalAmount,
    afterShares: beforeShares - withdrawalShares,
  };
};

export const isBelowMinimum = (amount: number): boolean => {
  return amount < 100; // exemple
};


