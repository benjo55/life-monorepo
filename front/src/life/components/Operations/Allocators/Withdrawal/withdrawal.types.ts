import {
  BaseAllocationAction,
  BaseCompartment,
  BaseSummary,
  BaseSupportLine,
} from "../OperationCore/operation.types";

export interface WithdrawalSupportLine extends BaseSupportLine {
  withdrawalAmount: number;
  withdrawalShares: number;

  remainingShares: number;
  remainingValue: number;
}

export type WithdrawalCompartment = BaseCompartment<WithdrawalSupportLine>;

export interface WithdrawalSummary extends BaseSummary {}

export interface WithdrawalState {
  compartments: WithdrawalCompartment[];
  summary: WithdrawalSummary;
  validationErrors: string[];
  totalOperationAmount: number;
}

export type WithdrawalAction = BaseAllocationAction<WithdrawalState>;
