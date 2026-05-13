import { Stack } from "@chakra-ui/react";
import { useMemo } from "react";

import CompartmentCard from "../OperationUI/Components/CompartmentCard";
import OperationTableBase from "../OperationUI/OperationTableBase";

import { OperationMode } from "../OperationCore/operation.enums";
import { buildOperationRows } from "../OperationCore/operation.rowBuilder";
import { withdrawalRowMapper } from "./withdrawal.rowMapper";
import { WithdrawalCompartment, WithdrawalState } from "./withdrawal.types";
import { getVisibleCompartments } from "../OperationCore/operation.compartment.utils";
import { OperationCategory } from "../OperationCore/operation.types";
import { OperationType } from "../../../../utils/operationLabels";

type AnyAction = { type: string; payload?: unknown };

interface Props {
  state: WithdrawalState;
  dispatch: React.Dispatch<AnyAction>;
  holdings: Record<number, { pru?: number; performance?: number }>;
  operationType: OperationType;
  selectedCompartmentId?: number;
}

const WithdrawalManualAllocator: React.FC<Props> = ({
  state,
  dispatch,
  holdings,
  operationType,
  selectedCompartmentId,
}) => {
  /* =========================================
     🔥 TOTAL CONTRAT (FIX POIDS)
  ========================================= */

  const totalContractValue = useMemo(() => {
    return state.compartments.reduce(
      (sum, c) =>
        sum + c.supports.reduce((s, sup) => s + (sup.existingValue ?? 0), 0),
      0,
    );
  }, [state.compartments]);

  /* =========================================
     COMPARTIMENTS VISIBLES
  ========================================= */
  const visibleCompartments = useMemo(() => {
    return getVisibleCompartments(state.compartments, {
      category: OperationCategory.DIVEST,
      operationMode: OperationMode.MANUAL,
      selectedCompartmentId,
    });
  }, [state.compartments, selectedCompartmentId]);

  return (
    <Stack spacing={6}>
      {visibleCompartments.map((comp: WithdrawalCompartment) => {
        const rows = buildOperationRows(
          comp.supports,
          comp.compartmentId,
          holdings,
          withdrawalRowMapper,
        );

        const executionBaseValue = comp.supports.reduce(
          (sum: number, s) => sum + (s.existingValue ?? 0),
          0,
        );

        const blockExecutedAmount = rows.reduce(
          (sum: number, r) => sum + (r.operationAmount ?? 0),
          0,
        );

        return (
          <CompartmentCard
            key={comp.compartmentId}
            compartmentName={comp.compartmentName}
            totalValue={executionBaseValue}
            totalContractValue={totalContractValue}
            supportsCount={comp.supports.length} // ✅ EXACTEMENT COMME AUTO
          >
            <OperationTableBase
              rows={rows}
              totalOperationAmount={blockExecutedAmount}
              blockExecutedAmount={blockExecutedAmount}
              executionBaseValue={executionBaseValue}
              operationMode={OperationMode.MANUAL}
              operationType={operationType}
              onManualChange={(row, value) => {
                const { compartmentId, supportId } = row.meta;

                dispatch({
                  type: "SET_SUPPORT_AMOUNT",
                  payload: {
                    compartmentId,
                    supportId,
                    amount: value,
                  },
                });
              }}
            />
          </CompartmentCard>
        );
      })}
    </Stack>
  );
};

export default WithdrawalManualAllocator;
