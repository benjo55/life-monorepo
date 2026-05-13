import { AddIcon } from "@chakra-ui/icons";
import { Box, HStack, IconButton, Stack, Text } from "@chakra-ui/react";
import { useMemo, useState } from "react";

import Typeahead from "../../../Commons/Basic/Typeahead";
import FinancialSupport from "../../../../entities/FinancialSupport";
import { baseLife, EXTENDED_ENDPOINTS } from "../../../../services/constants";
import { formatDateFr } from "../../../../functions/functions";

import {
  BaseCompartment,
  BaseSupportLine,
} from "../OperationCore/operation.types";

import {
  buildOperationRows,
  RowBuilderConfig,
} from "../OperationCore/operation.rowBuilder";

import OperationTableBase, {
  OperationRow,
} from "../OperationUI/OperationTableBase";
import CompartmentCard from "../OperationUI/Components/CompartmentCard";
import { OperationMode } from "../OperationCore/operation.enums";
import { OperationType } from "../../../../utils/operationLabels";

type AnyAction = { type: string; payload?: unknown };

interface Props<TSupport extends BaseSupportLine> {
  state: {
    compartments: BaseCompartment<TSupport>[];
  };
  dispatch: React.Dispatch<AnyAction>;
  holdings: Record<number, { pru?: number; performance?: number }>;
  selectedCompartmentId?: number;
  rowConfig: RowBuilderConfig<TSupport>;
  allowAddSupport?: boolean;
  allowDelete?: boolean;
  operationType: OperationType;
  onManualChangeOverride?: (
    row: OperationRow,
    value: number,
    dispatch: React.Dispatch<AnyAction>,
  ) => void;
}

function OperationManualAllocator<TSupport extends BaseSupportLine>({
  state,
  dispatch,
  holdings,
  selectedCompartmentId,
  rowConfig,
  allowAddSupport = false,
  allowDelete = false,
  operationType,
  onManualChangeOverride,
}: Props<TSupport>) {
  const [selectedSupportByCompartment, setSelectedSupportByCompartment] =
    useState<Record<number, FinancialSupport | null>>({});

  const visibleCompartments = useMemo(() => {
    if (selectedCompartmentId != null) {
      return state.compartments.filter(
        (c) => c.compartmentId === selectedCompartmentId,
      );
    }
    return state.compartments;
  }, [state.compartments, selectedCompartmentId]);

  const rowsByCompartment = useMemo(() => {
    return visibleCompartments.map((comp) => {
      const rows = buildOperationRows(
        comp.supports,
        comp.compartmentId,
        holdings,
        rowConfig,
      );

      return { comp, rows };
    });
  }, [visibleCompartments, holdings, rowConfig]);

  const dispatchDefault = (
    compartmentId: number,
    supportId: number,
    value: number,
  ) => {
    dispatch({
      type: "SET_SUPPORT_AMOUNT",
      payload: { compartmentId, supportId, amount: value },
    });
  };

  const totalContractValue = useMemo(() => {
    return state.compartments.reduce(
      (sum, c) =>
        sum + c.supports.reduce((s, sup) => s + (sup.existingValue ?? 0), 0),
      0,
    );
  }, [state.compartments]);

  return (
    <Stack spacing={6}>
      {rowsByCompartment.map(({ comp, rows }) => {
        const selected = selectedSupportByCompartment[comp.compartmentId];

        const blockExecutedAmount = rows.reduce(
          (sum, r) => sum + (r.operationAmount ?? 0),
          0,
        );

        const executionBaseValue = rows.reduce(
          (sum, r) => sum + r.initialAmount,
          0,
        );

        return (
          <CompartmentCard
            key={comp.compartmentId}
            compartmentName={comp.compartmentName}
            totalValue={executionBaseValue}
            totalContractValue={totalContractValue}
            supportsCount={rows.length}
          >
            {/* 🔥 TYPEAHEAD AU BON ENDROIT */}
            {allowAddSupport && (
              <Box mb={3}>
                <Text fontSize="sm" color="gray.500" mb={1}>
                  Ajouter un support
                </Text>

                <HStack>
                  <Box flex="1">
                    <Typeahead<FinancialSupport>
                      placeholder="Rechercher un support..."
                      apiEndpoint={`${baseLife.baseURL}${EXTENDED_ENDPOINTS.FINANCIALSUPPORTS_TYPEAHEAD}`}
                      selectedItem={
                        selected ? `${selected.label} (${selected.isin})` : ""
                      }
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
                    aria-label="Ajouter support"
                    icon={<AddIcon />}
                    colorScheme="blue"
                    onClick={() => {
                      if (!selected) return;

                      dispatch({
                        type: "ADD_SUPPORT",
                        payload: {
                          compartmentId: comp.compartmentId,
                          support: selected,
                        },
                      });

                      setSelectedSupportByCompartment((prev) => ({
                        ...prev,
                        [comp.compartmentId]: null,
                      }));
                    }}
                  />
                </HStack>
              </Box>
            )}

            {/* TABLE */}
            <OperationTableBase
              rows={rows}
              totalOperationAmount={blockExecutedAmount}
              blockExecutedAmount={blockExecutedAmount}
              executionBaseValue={executionBaseValue}
              operationMode={OperationMode.MANUAL}
              operationType={operationType}
              onManualChange={(row, value) => {
                if (onManualChangeOverride) {
                  return onManualChangeOverride(row, value, dispatch);
                }

                const { compartmentId, supportId } = row.meta;
                dispatchDefault(compartmentId, supportId, value);
              }}
              onDelete={
                allowDelete
                  ? (row) => {
                      const { compartmentId, supportId } = row.meta;
                      dispatch({
                        type: "REMOVE_SUPPORT",
                        payload: { compartmentId, supportId },
                      });
                    }
                  : undefined
              }
            />
          </CompartmentCard>
        );
      })}
    </Stack>
  );
}

export default OperationManualAllocator;
