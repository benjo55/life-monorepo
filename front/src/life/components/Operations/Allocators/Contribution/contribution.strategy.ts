import { AllocationStrategy } from "../OperationCore/allocation.strategy";
import { AllocationContext } from "../OperationCore/allocation.context";
import {
  ContributionCompartment,
  ContributionSummary,
  ContributionSupportLine,
} from "./contribution.types";
import { OperationCategory } from "../OperationCore/operation.types";
import { getAmountSign } from "../OperationCore/operation.direction";

export const contributionStrategy: AllocationStrategy<
  ContributionSupportLine,
  ContributionSummary
> = {
  computeSupport(
    support: ContributionSupportLine,
    ctx: { category: OperationCategory; amountDelta: number },
  ): ContributionSupportLine {
    const nav = support.nav ?? 0;
    if (nav === 0) return support;

    const sign = getAmountSign(ctx.category);

    const amount = ctx.amountDelta * sign;
    const shares = amount / nav;

    return {
      ...support,
      contributionShares: shares,
      contributionAmount: amount,
      newTotalShares: support.existingShares + shares,
      newTotalValue: (support.existingShares + shares) * nav,
    };
  },

  getSummaryFields(support: ContributionSupportLine) {
    return {
      shares: support.contributionShares ?? 0,
      value: support.contributionAmount ?? 0,
    };
  },

  getOperationAmount(support) {
    return support.contributionAmount ?? 0;
  },

  validate(
    context: AllocationContext<
      ContributionSupportLine,
      ContributionCompartment,
      ContributionSummary
    >,
  ): string[] {
    const errors: string[] = [];

    let total = 0;

    context.compartments.forEach((c) => {
      c.supports.forEach((s) => {
        total += s.contributionAmount ?? 0;
      });
    });

    if (total === 0) {
      errors.push("Aucun montant investi");
    }

    return errors;
  },
};
