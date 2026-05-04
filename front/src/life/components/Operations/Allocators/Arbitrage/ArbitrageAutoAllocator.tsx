import { Box, HStack, IconButton, Text } from "@chakra-ui/react";
import { AddIcon, DeleteIcon } from "@chakra-ui/icons";
import { useMemo, useState } from "react";
import FinancialSupport from "../../../../entities/FinancialSupport";
import { formatDateFr } from "../../../../functions/functions";
import { baseLife, EXTENDED_ENDPOINTS } from "../../../../services/constants";
import { OperationType } from "../../../../utils/operationLabels";
import Typeahead from "../../../Commons/Basic/Typeahead";
import { OperationFlow, OperationMode } from "../OperationCore/operation.enums";
import { buildOperationRows } from "../OperationCore/operation.rowBuilder";
import CompartmentCard from "../OperationUI/Components/CompartmentCard";
import OperationTableBase from "../OperationUI/OperationTableBase";
import { arbitrageRowMapper } from "./arbitrage.rowMapper";
import { ArbitrageState, ArbitrageSupportLine } from "./arbitrage.types";
import { getVisibleCompartments } from "../OperationCore/operation.compartment.utils";
import { OperationCategory } from "../OperationCore/operation.types";

interface Props {
  state: ArbitrageState;
  dispatch: React.Dispatch<any>;
  holdings: Record<number, { pru?: number; performance?: number }>;
  initialContractValue: number;
  totalOperationAmount: number;
  operationType: OperationType;
  operationMode: OperationMode;
  selectedCompartmentId?: number;
}

const ArbitrageAutoAllocator: React.FC<Props> = ({
  state,
  dispatch,
  holdings,
  initialContractValue,
  totalOperationAmount,
  operationType,
  operationMode,
  selectedCompartmentId,
}) => {
  const [selectedSupportByCompartment, setSelectedSupportByCompartment] =
    useState<Record<number, FinancialSupport | null>>({});

  const addTarget = (compartmentId: number) => {
    const support = selectedSupportByCompartment[compartmentId];
    if (!support) return;

    dispatch({
      type: "ADD_TARGET_SUPPORT",
      payload: { support, compartmentId },
    });

    setSelectedSupportByCompartment((prev) => ({
      ...prev,
      [compartmentId]: null,
    }));
  };

  const compartments = state?.compartments ?? [];
  if (!compartments.length) return null;

  /* =========================================================
     🔥 FIX : ne pas masquer les compartiments avec targets
  ========================================================= */

  const visibleCompartments = useMemo(() => {
    return getVisibleCompartments(compartments, {
      category: OperationCategory.ARBITRAGE,
      operationMode,
      selectedCompartmentId,
    });
  }, [compartments, selectedCompartmentId, operationMode]);
  return (
    <>
      {visibleCompartments.map((comp) => {
        const sourceSupports = comp.supports.filter(
          (s: ArbitrageSupportLine) => s.flow === OperationFlow.SOURCE,
        );

        const targetSupports = comp.supports.filter(
          (s: ArbitrageSupportLine) => s.flow === OperationFlow.TARGET,
        );

        const sourceRows = buildOperationRows(
          sourceSupports,
          comp.compartmentId,
          holdings,
          arbitrageRowMapper,
        );

        const targetRows = buildOperationRows(
          targetSupports,
          comp.compartmentId,
          holdings,
          arbitrageRowMapper,
        );

        const totalCompartmentValue = comp.supports.reduce(
          (sum: number, s: ArbitrageSupportLine) =>
            sum + (s.existingValue ?? 0),
          0,
        );

        const canArbitrate = totalCompartmentValue > 0;

        const blockSourceAmount = sourceRows.reduce(
          (sum, r) => sum + (r.operationAmount ?? 0),
          0,
        );

        const blockTargetAmount = targetRows.reduce(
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
          >
            {/* ================= SOURCE ================= */}
            <Box mb={4}>
              <Text
                fontWeight="bold"
                mb={2}
                color={canArbitrate ? "inherit" : "gray.500"}
              >
                {canArbitrate
                  ? "Supports à vendre"
                  : "Aucun support à arbitrer dans ce compartiment"}
              </Text>

              <OperationTableBase
                rows={sourceRows}
                totalOperationAmount={totalOperationAmount}
                blockExecutedAmount={blockSourceAmount}
                executionBaseValue={totalCompartmentValue}
                operationMode={OperationMode.MANUAL}
                operationType={operationType}
                headerBadgeLabel="SOURCE"
                variant="source"
              />
            </Box>

            {/* ================= ADD TARGET ================= */}
            <Box mb={4}>
              <Text fontWeight="bold">Ajouter un support cible</Text>

              <HStack mt={2}>
                <Box flex="1">
                  <Typeahead<FinancialSupport>
                    placeholder="Rechercher un support..."
                    apiEndpoint={`${baseLife.baseURL}${EXTENDED_ENDPOINTS.FINANCIALSUPPORTS_TYPEAHEAD}`}
                    selectedItem={
                      selectedSupportByCompartment[comp.compartmentId]
                        ? `${
                            selectedSupportByCompartment[comp.compartmentId]
                              ?.label
                          } (${
                            selectedSupportByCompartment[comp.compartmentId]
                              ?.isin
                          })`
                        : ""
                    }
                    disabled={!canArbitrate}
                    onSelectTypeahead={(s) => {
                      if (!s) return;

                      setSelectedSupportByCompartment((prev) => ({
                        ...prev,
                        [comp.compartmentId]: s,
                      }));
                    }}
                    renderTypeahead={(s) => (
                      <Box p={2}>
                        <Box fontWeight="600">
                          {s.label} ({s.isin})
                        </Box>

                        {s.lastValuationAmount != null && (
                          <Box fontSize="sm" color="gray.500">
                            VL: {s.lastValuationAmount.toFixed(2)} €
                            {s.lastValuationDate && (
                              <> ({formatDateFr(s.lastValuationDate)})</>
                            )}
                          </Box>
                        )}
                      </Box>
                    )}
                  />
                </Box>

                <IconButton
                  aria-label="Ajouter"
                  icon={<AddIcon />}
                  onClick={() => addTarget(comp.compartmentId)}
                  disabled={!canArbitrate}
                />
              </HStack>
            </Box>

            {/* ================= TARGET ================= */}
            <Box mt={4}>
              <Text fontSize="sm" fontWeight="600" mb={2}>
                Supports à acheter
              </Text>

              <OperationTableBase
                rows={targetRows}
                totalOperationAmount={totalOperationAmount}
                blockExecutedAmount={blockTargetAmount}
                executionBaseValue={totalCompartmentValue}
                operationMode={OperationMode.GLOBAL}
                operationType={operationType}
                headerBadgeLabel="CIBLE"
                variant="target"
                onExtraAction={(row) => (
                  <IconButton
                    aria-label="Supprimer"
                    icon={<DeleteIcon />}
                    size="sm"
                    variant="ghost"
                    colorScheme="red"
                    onClick={() => {
                      dispatch({
                        type: "REMOVE_TARGET_SUPPORT",
                        payload: {
                          compartmentId: row.meta.compartmentId,
                          supportId: row.meta.supportId,
                        },
                      });
                    }}
                  />
                )}
              />
            </Box>
          </CompartmentCard>
        );
      })}
    </>
  );
};

export default ArbitrageAutoAllocator;
