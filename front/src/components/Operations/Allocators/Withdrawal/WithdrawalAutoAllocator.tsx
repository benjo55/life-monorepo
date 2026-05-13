import CompartmentCard from "../OperationUI/Components/CompartmentCard";
import OperationTableBase from "../OperationUI/OperationTableBase";
import { WithdrawalState } from "./withdrawal.types";
import { OperationType } from "../../../../utils/operationLabels";
import { buildOperationRows } from "../OperationCore/operation.rowBuilder";
import { OperationMode } from "../OperationCore/operation.enums";
import OperationTotalAllocation from "../OperationUI/Components/OperationTotalAllocation";
import { useEffect, useMemo, useState } from "react";

interface Props {
  state: WithdrawalState;
  holdings: Record<number, { pru?: number; performance?: number }>;
  selectedCompartmentId?: number;
  initialContractValue: number;
  operationType: OperationType;
  totalOperationAmount: number;
}

const WithdrawalAutoAllocator: React.FC<Props> = ({
  state,
  holdings,
  selectedCompartmentId,
  initialContractValue,
  operationType,
  totalOperationAmount,
}) => {
  const [expanded, setExpanded] = useState<Record<number, boolean>>({});

  const compartmentsToRender = useMemo(() => {
    const isWithdrawable = (c: (typeof state.compartments)[number]) =>
      c.supports?.some(
        (s) => (s.existingValue ?? 0) > 0 || (s.existingShares ?? 0) > 0,
      );
    return !state.compartments.length
      ? []
      : state.compartments.filter((c) =>
          selectedCompartmentId !== undefined
            ? c.compartmentId === selectedCompartmentId
            : isWithdrawable(c),
        );
  }, [state, selectedCompartmentId]);

  /* =========================================================
     EXPANSION SAFE
  ========================================================= */

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setExpanded((prev) => {
      const next = { ...prev };
      let changed = false;

      compartmentsToRender.forEach((c) => {
        if (next[c.compartmentId] === undefined) {
          next[c.compartmentId] = true;
          changed = true;
        }
      });

      return changed ? next : prev;
    });
  }, [compartmentsToRender]);

  const toggle = (id: number) => {
    setExpanded((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  if (!compartmentsToRender.length) return null;

  return (
    <>
      {compartmentsToRender.map((comp) => {
        /* =========================================================
           🔥 FIX MÉTIER : supports réellement désinvestis
        ========================================================= */

        const rows = buildOperationRows(
          comp.supports,
          comp.compartmentId,
          holdings,
          {
            getOperationAmount: (s) => s.withdrawalAmount,
            getSimulatedShares: (s) => s.remainingShares,
            getSimulatedAmount: (s) => s.remainingValue,
          },
        );

        const totalAllocation = rows.reduce(
          (sum, r) => sum + (r.operationAmount ?? 0),
          0,
        );

        const executionBaseValue =
          selectedCompartmentId !== undefined
            ? comp.supports.reduce((sum, s) => sum + (s.existingValue ?? 0), 0)
            : initialContractValue;

        const blockExecutedAmount =
          selectedCompartmentId !== undefined
            ? state.summary.totalAmount
            : comp.supports.reduce(
                (sum, s) => sum + (s.withdrawalAmount ?? 0),
                0,
              );

        const totalCompartmentValue = comp.supports.reduce(
          (sum, s) => sum + (s.existingValue ?? 0),
          0,
        );

        return (
          <CompartmentCard
            key={comp.compartmentId}
            compartmentName={comp.compartmentName}
            totalValue={totalCompartmentValue}
            totalContractValue={initialContractValue}
            supportsCount={comp.supports.length} // ✅ FIX ICI
            isExpanded={expanded[comp.compartmentId] !== false}
            onToggle={() => toggle(comp.compartmentId)}
          >
            <OperationTableBase
              rows={rows}
              totalOperationAmount={totalOperationAmount}
              blockExecutedAmount={blockExecutedAmount}
              executionBaseValue={executionBaseValue}
              operationMode={OperationMode.GLOBAL}
              operationType={operationType}
            />
            <OperationTotalAllocation amount={totalAllocation} />
          </CompartmentCard>
        );
      })}
    </>
  );
};

export default WithdrawalAutoAllocator;
