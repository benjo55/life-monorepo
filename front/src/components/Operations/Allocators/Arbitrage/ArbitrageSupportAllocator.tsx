import OperationSupportAllocator from "../OperationUI/OperationSupportAllocator";
import ArbitrageAutoAllocator from "./ArbitrageAutoAllocator";
import { ArbitrageState } from "./arbitrage.types";
import { useArbitrageReducer } from "./useArbitrageReducer";

import Contract from "../../../../entities/Contract";
import { OperationType } from "../../../../utils/operationLabels";
import ArbitrageManualAllocator from "./ArbitrageManualAllocator";
import { OperationFlow } from "../OperationCore/operation.enums";
import { OperationForm } from "../../../../datas/dataOperations";

interface Props {
  contract: Contract;
  operationType: OperationType;
  setEntityForm: (
    form: OperationForm | ((prev: OperationForm) => OperationForm),
  ) => void;
}

const ArbitrageSupportAllocator: React.FC<Props> = (props) => {
  const createInitialState = (contract: Contract): ArbitrageState => {
    const mappedCompartments =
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
              compartmentId: comp.id, // 🔥 CRITIQUE

              supportId: s.supportId,
              supportName: s.support?.label ?? "Support",
              isin: s.support?.isin ?? "",

              nav,
              navDate: s.support?.lastValuationDate
                ? new Date(s.support.lastValuationDate).toISOString()
                : new Date().toISOString(),

              existingShares: s.currentShares ?? 0,
              existingValue: s.currentAmount ?? 0,

              flow: OperationFlow.SOURCE, // 🔥 FIX MAJEUR

              arbitrageAmount: 0,
              arbitrageShares: 0,

              newTotalShares: s.currentShares ?? 0,
              newTotalValue: s.currentAmount ?? 0,

              newWeight: 0,
            };
          }) ?? [],
      })) ?? [];

    return {
      compartments: mappedCompartments,

      summary: {
        totalAmount: 0,
        totalShares: 0,
        totalValue: contract.currentValue ?? 0,

        totalSourceAmount: 0,
        totalTargetAmount: 0,
      },

      validationErrors: [],

      selectedSourceSupportIds: [],
      selectedTargetSupportIds: [],

      totalOperationAmount: 0,
    };
  };

  return (
    <OperationSupportAllocator<ArbitrageState>
      {...props}
      setEntityForm={props.setEntityForm}
      reducerHook={useArbitrageReducer}
      TableComponent={ArbitrageAutoAllocator}
      ManualComponent={ArbitrageManualAllocator}
      createInitialState={createInitialState}
    />
  );
};

export default ArbitrageSupportAllocator;
