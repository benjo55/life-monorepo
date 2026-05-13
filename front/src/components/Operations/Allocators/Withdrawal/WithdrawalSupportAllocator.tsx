import OperationSupportAllocator from "../OperationUI/OperationSupportAllocator";
import { useWithdrawalReducer } from "./useWithdrawalReducer";
import WithdrawalAutoAllocator from "./WithdrawalAutoAllocator";
import WithdrawalManualAllocator from "./WithdrawalManualAllocator";

import { WithdrawalState } from "./withdrawal.types";

import Contract from "../../../../entities/Contract";
import { OperationType } from "../../../../utils/operationLabels";
import { OperationForm } from "../../../../datas/dataOperations";

interface Props {
  contract: Contract;
  operationType: OperationType;
  setEntityForm: (
    form: OperationForm | ((prev: OperationForm) => OperationForm),
  ) => void;
}

const WithdrawalSupportAllocator: React.FC<Props> = (props) => {
  const createInitialState = (contract: Contract): WithdrawalState => {
    return {
      compartments:
        contract.compartments?.map((comp) => ({
          compartmentId: comp.id,
          compartmentName: comp.label,

          supports:
            comp.supports?.map((s) => {
              const nav =
                s.currentShares && s.currentShares > 0
                  ? (s.currentAmount ?? 0) / s.currentShares
                  : 0;

              return {
                supportId: s.supportId,
                supportName: s.support?.label ?? "Support",
                isin: s.support?.isin ?? "",

                nav,
                navDate: s.support?.lastValuationDate
                  ? new Date(s.support.lastValuationDate).toISOString()
                  : new Date().toISOString(),

                initialShares: s.currentShares ?? 0,
                initialValue: s.currentAmount ?? 0,

                existingShares: s.currentShares ?? 0,
                existingValue: s.currentAmount ?? 0,

                withdrawalAmount: 0,
                withdrawalShares: 0,

                remainingShares: s.currentShares ?? 0,
                remainingValue: s.currentAmount ?? 0,

                newWeight: 0,
              };
            }) ?? [],
        })) ?? [],

      summary: {
        totalAmount: 0,
        totalShares: 0,
        totalValue: contract.currentValue ?? 0,
      },

      validationErrors: [],
      totalOperationAmount: 0,
    };
  };

  return (
    <OperationSupportAllocator
      {...props}
      setEntityForm={props.setEntityForm}
      reducerHook={useWithdrawalReducer}
      TableComponent={WithdrawalAutoAllocator}
      ManualComponent={WithdrawalManualAllocator}
      createInitialState={createInitialState}
    />
  );
};

export default WithdrawalSupportAllocator;
