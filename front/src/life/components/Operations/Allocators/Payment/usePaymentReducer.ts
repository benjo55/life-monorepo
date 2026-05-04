import { useReducer } from "react";
import {
  PaymentState,
  PaymentInputMode,
} from "./payment.types";
import { OperationSupportAllocation } from "../../../../entities/OperationSupportAllocation";

type PaymentAction =
  | { type: "SET_MODE"; payload: PaymentInputMode }
  | { type: "SET_AMOUNT"; payload: number }
  | { type: "SET_ALLOCATIONS"; payload: OperationSupportAllocation[] }
  | { type: "SET_VALIDATION_ERRORS"; payload: string[] };

const reducer = (
  state: PaymentState,
  action: PaymentAction
): PaymentState => {
  switch (action.type) {
    case "SET_MODE":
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

export const usePaymentReducer = (
  initialState: PaymentState
) => {
  return useReducer(reducer, initialState);
};
