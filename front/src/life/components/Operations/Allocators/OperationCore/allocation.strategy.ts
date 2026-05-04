import { AllocationContext } from "./allocation.context";
import {
  BaseSummary,
  BaseSupportLine,
  OperationCategory,
} from "./operation.types";

export interface AllocationStrategy<
  TSupport extends BaseSupportLine,
  TSummary extends BaseSummary,
> {
  computeSupport(
    support: TSupport,
    params: {
      category: OperationCategory;
      amountDelta: number;
    },
  ): TSupport;

  getSummaryFields(support: TSupport): {
    shares: number;
    value: number;
  };

  /**
   * 🔥 NEW — unify operation amount
   */
  getOperationAmount?(support: TSupport): number;

  validate?(context: AllocationContext<any, any, TSummary>): string[];

  computeAmountDelta?(support: TSupport, totalAmount: number): number;
}
