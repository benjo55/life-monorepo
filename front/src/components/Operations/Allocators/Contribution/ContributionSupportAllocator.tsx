import OperationSupportAllocator from "../OperationUI/OperationSupportAllocator";
import { useContributionReducer } from "./useContributionReducer";
import ContributionAutoAllocator from "./ContributionAutoAllocator";
import ContributionManualAllocator from "./ContributionManualAllocator";

import { ContributionState } from "./contribution.types";

import Contract from "../../../../entities/Contract";
import { OperationType } from "../../../../utils/operationLabels";
import { OperationFlow } from "../OperationCore/operation.enums";
import { OperationForm } from "../../../../datas/dataOperations";

interface Props {
  contract: Contract;
  operationType: OperationType;
  entityForm: OperationForm; // 🔥 À TYPER CORRECTEMENT
  setEntityForm: (
    form: OperationForm | ((prev: OperationForm) => OperationForm),
  ) => void;
}

const ContributionSupportAllocator: React.FC<Props> = (props) => {
  const createInitialState = (contract: Contract): ContributionState => {
    return {
      // mode: "GLOBAL",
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

                contributionAmount: 0,
                contributionShares: 0,

                newTotalShares: s.currentShares ?? 0,
                newTotalValue: s.currentAmount ?? 0,

                newWeight: 0,
                flow: OperationFlow.EXISTING,
                isNew: false,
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
      reducerHook={useContributionReducer}
      TableComponent={ContributionAutoAllocator}
      ManualComponent={ContributionManualAllocator}
      createInitialState={createInitialState}
    />
  );
};

export default ContributionSupportAllocator;
