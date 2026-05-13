import { OperationFlow } from "../OperationCore/operation.enums";
import {
  BaseCompartment,
  BaseSummary,
  BaseSupportLine,
} from "../OperationCore/operation.types";

export interface ContributionSupportLine extends BaseSupportLine {
  initialShares: number;
  initialValue: number;

  contributionAmount: number;
  contributionShares: number;

  newTotalShares: number;
  newTotalValue: number;

  flow: OperationFlow;
  isNew?: boolean;
}

export type ContributionCompartment = BaseCompartment<ContributionSupportLine>;

export type ContributionSummary = BaseSummary;

export interface ContributionState {
  compartments: ContributionCompartment[];
  summary: ContributionSummary;
  validationErrors: string[];
  totalOperationAmount: number;
}
