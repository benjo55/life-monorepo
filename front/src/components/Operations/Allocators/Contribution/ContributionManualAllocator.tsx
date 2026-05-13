import { AddIcon } from "@chakra-ui/icons";
import {
  Box,
  Divider,
  HStack,
  IconButton,
  Stack,
  Text,
} from "@chakra-ui/react";
import { useMemo, useState } from "react";

import FinancialSupport from "../../../../entities/FinancialSupport";
import { formatDateFr } from "../../../../functions/functions";
import { baseLife, EXTENDED_ENDPOINTS } from "../../../../services/constants";
import Typeahead from "../../../Commons/Basic/Typeahead";

import { buildOperationRows } from "../OperationCore/operation.rowBuilder";
import CompartmentCard from "../OperationUI/Components/CompartmentCard";
import OperationTableBase, {
  OperationRow,
} from "../OperationUI/OperationTableBase";

import { contributionRowMapper } from "./contribution.rowMapper";
import { ContributionState } from "./contribution.types";
import {
  isExistingSupport,
  isNewSupport,
} from "../OperationCore/operation.rules";
import { OperationMode } from "../OperationCore/operation.enums";

interface Props {
  state: ContributionState;
  dispatch: React.Dispatch<{ type: string; payload?: unknown }>;
  holdings: Record<number, { pru?: number; performance?: number }>;
  selectedCompartmentId?: number;
}

const ContributionManualAllocator: React.FC<Props> = ({
  state,
  dispatch,
  holdings,
  selectedCompartmentId,
}) => {
  const [selectedSupport, setSelectedSupport] =
    useState<FinancialSupport | null>(null);

  /* =========================================================
     COMPARTIMENTS VISIBLES
  ========================================================= */

  const compartments = useMemo(() => {
    if (selectedCompartmentId !== undefined) {
      return state.compartments.filter(
        (c) => c.compartmentId === selectedCompartmentId,
      );
    }

    return state.compartments;
  }, [state.compartments, selectedCompartmentId]);

  /* =========================================================
     ACTIONS
  ========================================================= */

  const setAmount = (
    compartmentId: number,
    supportId: number,
    value: number,
  ) => {
    dispatch({
      type: "SET_SUPPORT_AMOUNT",
      payload: { compartmentId, supportId, amount: value },
    });
  };

  const addSupport = (compartmentId: number) => {
    if (!selectedSupport) return;

    dispatch({
      type: "ADD_SUPPORT",
      payload: {
        compartmentId,
        support: selectedSupport,
      },
    });

    setSelectedSupport(null);
  };

  const removeSupport = (compartmentId: number, supportId: number) => {
    dispatch({
      type: "REMOVE_SUPPORT",
      payload: { compartmentId, supportId },
    });
  };

  /* =========================================================
     RENDER
  ========================================================= */

  return (
    <Stack spacing={6}>
      {compartments.map((comp) => {
        const existingSupports = comp.supports.filter((s) =>
          isExistingSupport(s.flow),
        );

        const newSupports = comp.supports.filter((s) => isNewSupport(s.flow));

        const existingRows = buildOperationRows(
          existingSupports,
          comp.compartmentId,
          holdings,
          contributionRowMapper,
        );

        const newRows = buildOperationRows(
          newSupports,
          comp.compartmentId,
          holdings,
          contributionRowMapper,
        );

        /* ================= TOTAL ================= */

        const totalAmount = [...existingRows, ...newRows].reduce(
          (sum, r) => sum + (r.operationAmount ?? 0),
          0,
        );

        const totalValue = comp.supports.reduce(
          (sum, s) => sum + (s.existingValue ?? 0),
          0,
        );

        return (
          <CompartmentCard
            key={comp.compartmentId}
            compartmentName={comp.compartmentName}
            totalValue={totalValue}
            totalContractValue={0}
            supportsCount={comp.supports.length}
          >
            {/* ================= EXISTING ================= */}
            <Text fontWeight="bold" mb={2}>
              Supports existants
            </Text>

            <OperationTableBase
              rows={existingRows}
              totalOperationAmount={totalAmount}
              blockExecutedAmount={totalAmount}
              executionBaseValue={totalValue}
              operationMode={OperationMode.MANUAL}
              operationType="FreePayment"
              variant="source"
              onManualChange={(row: OperationRow, value: number) => {
                setAmount(row.meta.compartmentId, row.meta.supportId, value);
              }}
            />

            <Divider my={4} />

            {/* ================= NEW SUPPORTS ================= */}
            <Text fontWeight="bold" mb={2}>
              Supports à investir
            </Text>

            {/* ADD SUPPORT */}
            <HStack mb={3}>
              <Box flex="1">
                <Typeahead<FinancialSupport>
                  placeholder="Ajouter un support..."
                  apiEndpoint={`${baseLife.baseURL}${EXTENDED_ENDPOINTS.FINANCIALSUPPORTS_TYPEAHEAD}`}
                  selectedItem={
                    selectedSupport
                      ? `${selectedSupport.label} (${selectedSupport.isin})`
                      : ""
                  }
                  onSelectTypeahead={(s) => setSelectedSupport(s ?? null)}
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
                colorScheme="green"
                onClick={() => addSupport(comp.compartmentId)}
              />
            </HStack>

            {/* NEW TABLE */}
            <OperationTableBase
              rows={newRows}
              totalOperationAmount={totalAmount}
              blockExecutedAmount={totalAmount}
              executionBaseValue={totalValue}
              operationMode={OperationMode.MANUAL}
              operationType="FreePayment"
              variant="target"
              onManualChange={(row: OperationRow, value: number) => {
                setAmount(row.meta.compartmentId, row.meta.supportId, value);
              }}
              onDelete={(row: OperationRow) => {
                removeSupport(row.meta.compartmentId, row.meta.supportId);
              }}
            />

            {/* ================= TOTAL ================= */}
            <Box mt={3}>
              <Text fontWeight="bold">
                Total allocation : {totalAmount.toFixed(2)} €
              </Text>
            </Box>
          </CompartmentCard>
        );
      })}
    </Stack>
  );
};

export default ContributionManualAllocator;
