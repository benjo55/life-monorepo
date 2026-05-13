import CompartmentCard from "../OperationUI/Components/CompartmentCard";
import OperationTableBase from "../OperationUI/OperationTableBase";
import { ContributionState } from "./contribution.types";
import { buildOperationRows } from "../OperationCore/operation.rowBuilder";
import { useEffect, useMemo, useState } from "react";
import { OperationMode } from "../OperationCore/operation.enums";
import { OperationType } from "../../../../utils/operationLabels";
import OperationTotalAllocation from "../OperationUI/Components/OperationTotalAllocation";
import { getOperationCategory } from "../OperationCore/operation.category";
import { shouldDisplayCompartment } from "../OperationCore/operation.rules";

interface Props {
  state: ContributionState;
  holdings: Record<number, { pru?: number; performance?: number }>;
  selectedCompartmentId?: number;
  initialContractValue: number;
  operationType: OperationType;
  operationMode: OperationMode;
  totalOperationAmount: number;
}

const ContributionAutoAllocator: React.FC<Props> = ({
  state,
  holdings,
  selectedCompartmentId,
  initialContractValue,
  operationType,
  operationMode,
  totalOperationAmount,
}) => {
  const [expanded, setExpanded] = useState<Record<number, boolean>>({});

  /* =========================================================
     SAFE DATA (clé du fix)
  ========================================================= */

  const compartments = useMemo(
    () => state?.compartments ?? [],
    [state?.compartments],
  );

  /* =========================================================
     FILTRAGE MÉTIER
  ========================================================= */

  const compartmentsToRender = useMemo(() => {
    const category = getOperationCategory(operationType);

    return compartments.filter((c) => {
      if (selectedCompartmentId !== undefined) {
        return c.compartmentId === selectedCompartmentId;
      }

      const hasExisting = c.supports?.some((s) => (s.existingValue ?? 0) > 0);

      if (hasExisting) return true;

      return shouldDisplayCompartment(c, {
        category,
        mode: operationMode,
      });
    });
  }, [compartments, selectedCompartmentId, operationMode, operationType]);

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

  /* =========================================================
     RENDER
  ========================================================= */

  return (
    <>
      {compartmentsToRender.length === 0 ? (
        <></> // 🔥 structure stable
      ) : (
        compartmentsToRender.map((comp) => {
          const rows = buildOperationRows(
            comp.supports,
            comp.compartmentId,
            holdings,
            {
              getOperationAmount: (s) => s.contributionAmount,
              getSimulatedShares: (s) => s.newTotalShares,
              getSimulatedAmount: (s) => s.newTotalValue,
            },
          );

          const executionBaseValue =
            selectedCompartmentId !== undefined
              ? comp.supports.reduce(
                  (sum, s) => sum + (s.existingValue ?? 0),
                  0,
                )
              : initialContractValue;

          const blockExecutedAmount = rows.reduce(
            (sum, r) => sum + (r.operationAmount ?? 0),
            0,
          );

          const totalCompartmentValue = comp.supports.reduce(
            (sum, s) => sum + (s.existingValue ?? 0),
            0,
          );

          const totalAllocation = rows.reduce(
            (sum, r) => sum + (r.operationAmount ?? 0),
            0,
          );

          return (
            <CompartmentCard
              key={comp.compartmentId}
              compartmentName={comp.compartmentName}
              totalValue={totalCompartmentValue}
              totalContractValue={initialContractValue}
              supportsCount={comp.supports.length}
              isExpanded={expanded[comp.compartmentId] !== false}
              onToggle={() => toggle(comp.compartmentId)}
            >
              <OperationTableBase
                rows={rows}
                totalOperationAmount={totalOperationAmount}
                blockExecutedAmount={blockExecutedAmount}
                executionBaseValue={executionBaseValue}
                operationMode={operationMode}
                operationType={operationType}
              />
              <OperationTotalAllocation amount={totalAllocation} />
            </CompartmentCard>
          );
        })
      )}
    </>
  );
};

export default ContributionAutoAllocator;
