import { OperationCategory } from "../OperationCore/operation.types";
import { withdrawalStrategy } from "./withdrawal.strategy";
import { useBaseAllocationReducer } from "../OperationCore/useBaseAllocationReducer";
import { WithdrawalState } from "./withdrawal.types";
import { cloneCompartments } from "../OperationCore/allocation.utils";
import { applyProportionalWeights } from "../OperationCore/operation.weights";
import { applyManualSupportUpdate } from "../OperationCore/operation.manual.helpers";
import { resetOperationState } from "../OperationCore/operation.reset";
import { resetWithdrawalSupport } from "./withdrawal.reset";

export function useWithdrawalReducer(initialState: WithdrawalState) {
  return useBaseAllocationReducer(
    initialState,
    OperationCategory.DIVEST, // ✅

    withdrawalStrategy,

    (state, action, engine) => {
      switch (action.type) {
        case "SET_SUPPORT_AMOUNT":
          return applyManualSupportUpdate(
            state,
            action.payload,
            withdrawalStrategy,
            OperationCategory.DIVEST, // ✅
          );

        case "SET_TOTAL_AMOUNT": {
          const { amount, selectedCompartmentId } = action.payload;

          const compartments = applyProportionalWeights(
            cloneCompartments(state.compartments),
            selectedCompartmentId,
          );

          const result = engine.compute({
            category: OperationCategory.DIVEST, // ✅
            compartments,
            summary: {
              ...state.summary,
              totalAmount: amount,
            },
          });

          if (!amount) {
            const reset = resetOperationState(
              state.compartments,
              state.summary,
              { resetSupport: resetWithdrawalSupport },
            );

            return {
              ...state,
              ...reset,
              validationErrors: [],
            };
          }

          return {
            ...state,
            compartments: result.compartments,
            summary: result.summary,
            validationErrors: result.validationErrors ?? [],
          };
        }

        default:
          return null;
      }
    },
  );
}
