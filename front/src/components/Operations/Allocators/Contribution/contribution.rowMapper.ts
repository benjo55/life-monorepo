import { ContributionSupportLine } from "./contribution.types";
import { OperationRowMapping } from "../OperationCore/operation.rowMapper";

export const contributionRowMapper: OperationRowMapping<ContributionSupportLine> =
  {
    getOperationAmount: (s) => s.contributionAmount ?? 0,
    getSimulatedShares: (s) => s.newTotalShares,
    getSimulatedAmount: (s) => s.newTotalValue,
  };
