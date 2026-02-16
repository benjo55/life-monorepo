import { useMemo } from "react";
import {
  computeAmountFromShares,
  computeSharesFromAmount,
  computeAfterValues,
  isBelowMinimum,
} from "./withdrawalCalculations";
import { OperationSupportAllocation } from "../../../../entities/OperationSupportAllocation";

export interface EnrichedWithdrawalAllocation
  extends OperationSupportAllocation {
  compartmentId?: number;
  compartmentLabel?: string;

  isin?: string | null;
  supportLabel?: string | null;

  vl?: number;
  vlDate?: string | Date;

  pru?: number;
  performance?: number;

  beforeAmount: number;
  beforeShares: number;

  withdrawalAmount: number;
  withdrawalShares: number;

  afterAmount: number;
  afterShares: number;

  belowMin: boolean;
}

export const useWithdrawalDistribution = (
  allocations: OperationSupportAllocation[],
  mode: "amount" | "shares"
) => {

  const enriched = useMemo(() => {

    return allocations.map(a => {

      const nav =
        a.navAtOperation ??
        a.support?.lastValuationAmount ??
        0;

      const safeNav = nav > 0 ? nav : 0;

      const beforeAmount = a.currentAmount ?? 0;
      const beforeShares = a.currentShares ?? 0;

      const withdrawalAmount =
        mode === "shares"
          ? computeAmountFromShares(a.shares ?? 0, safeNav)
          : a.amount ?? 0;

      const withdrawalShares =
        mode === "shares"
          ? a.shares ?? 0
          : safeNav > 0
          ? computeSharesFromAmount(withdrawalAmount, safeNav)
          : 0;

      const { afterAmount, afterShares } =
        computeAfterValues(
          beforeAmount,
          beforeShares,
          withdrawalAmount,
          withdrawalShares
        );

      return {
        ...a,

        compartmentId: a.compartmentId,
        compartmentLabel: a.compartment?.label,

        isin: a.support?.isin,
        supportLabel: a.support?.label,

        vl: safeNav,
        vlDate: a.support?.lastValuationDate ?? undefined,

        pru: a.pru ?? undefined,
        performance: a.performance ?? 0,

        beforeAmount,
        beforeShares,
        withdrawalAmount,
        withdrawalShares,
        afterAmount,
        afterShares,
        belowMin: isBelowMinimum(afterAmount)
      };
    });

  }, [allocations, mode]);

  const belowMinExists = useMemo(
    () => enriched.some(a => a.belowMin),
    [enriched]
  );

  return { enriched, belowMinExists };
};

