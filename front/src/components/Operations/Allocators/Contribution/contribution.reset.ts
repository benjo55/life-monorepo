import { ContributionSupportLine } from "./contribution.types";

export const resetContributionSupport = (s: ContributionSupportLine) => ({
  ...s,
  contributionAmount: 0,
  contributionShares: 0,
  newTotalShares: s.existingShares,
  newTotalValue: s.existingValue,
});
