import { useReducer } from "react";
import {
  WithdrawalState,
  WithdrawalScope,
  WithdrawalInputMode,
} from "./withdrawal.types";
import { OperationSupportAllocation } from "../../../../entities/OperationSupportAllocation";

type WithdrawalAction =
  | { type: "SET_SCOPE"; payload: WithdrawalScope }
  | { type: "SET_INPUT_MODE"; payload: WithdrawalInputMode }
  | { type: "SET_AMOUNT"; payload: number }
  | { type: "SET_PERCENTAGE"; payload: number }
  | { type: "SET_COMPARTMENT"; payload: number }
  | { type: "SET_SUPPORT"; payload: number }
  | { type: "APPLY_PRORATA"; payload: OperationSupportAllocation[] }
  | { type: "SET_ALLOCATIONS"; payload: OperationSupportAllocation[] }
  | { type: "SET_VALIDATION_ERRORS"; payload: string[] };

const reducer = (
  state: WithdrawalState,
  action: WithdrawalAction,
): WithdrawalState => {
  switch (action.type) {
    case "SET_SCOPE":
      return {
        ...state,
        scope: action.payload,
        selectedCompartmentId: undefined,
        selectedSupportId: undefined,
        allocations: [],
        validationErrors: [],
      };

    case "SET_INPUT_MODE":
      return {
        ...state,
        inputMode: action.payload,
        validationErrors: [],
      };

    case "SET_AMOUNT":
      return {
        ...state,
        amount: action.payload,
        validationErrors: [],
      };

    case "SET_PERCENTAGE":
      return {
        ...state,
        percentage: action.payload,
        validationErrors: [],
      };

    case "SET_COMPARTMENT":
      return {
        ...state,
        selectedCompartmentId: action.payload,
        selectedSupportId: undefined,
        allocations: [],
        validationErrors: [],
      };

    case "SET_SUPPORT":
      return {
        ...state,
        selectedSupportId: action.payload,
        allocations: [],
        validationErrors: [],
      };

    case "APPLY_PRORATA":
      return {
        ...state,
        allocations: action.payload,
      };

    case "SET_ALLOCATIONS":
      return {
        ...state,
        allocations: action.payload,
      };

    case "SET_VALIDATION_ERRORS":
      return {
        ...state,
        validationErrors: action.payload,
      };

    default:
      return state;
  }
};

export const useWithdrawalReducer = (initialState: WithdrawalState) => {
  return useReducer(reducer, initialState);
};
