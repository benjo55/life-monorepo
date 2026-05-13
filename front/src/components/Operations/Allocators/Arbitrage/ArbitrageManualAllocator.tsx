import { AddIcon, LockIcon, UnlockIcon } from "@chakra-ui/icons";
import {
  AlertDialog,
  AlertDialogBody,
  AlertDialogContent,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogOverlay,
  Box,
  Button,
  Divider,
  HStack,
  IconButton,
  Stack,
  Text,
} from "@chakra-ui/react";
import { useMemo, useRef, useState } from "react";

import FinancialSupport from "../../../../entities/FinancialSupport";
import { formatDateFr } from "../../../../functions/functions";
import { baseLife, EXTENDED_ENDPOINTS } from "../../../../services/constants";
import Typeahead from "../../../Commons/Basic/Typeahead";

import { buildOperationRows } from "../OperationCore/operation.rowBuilder";
import CompartmentCard from "../OperationUI/Components/CompartmentCard";
import OperationTableBase, {
  OperationRow,
} from "../OperationUI/OperationTableBase";

import { OperationFlow, OperationMode } from "../OperationCore/operation.enums";
import { arbitrageRowMapper } from "./arbitrage.rowMapper";
import { ArbitrageState } from "./arbitrage.types";

interface Props {
  state: ArbitrageState;
  dispatch: React.Dispatch<{ type: string; payload?: unknown }>;
  holdings: Record<number, { pru?: number; performance?: number }>;
  selectedCompartmentId?: number;
}

type AllInConfirmAction =
  | { type: "visible" }
  | { type: "compartment"; compartmentId: number; compartmentName: string };

const ArbitrageManualAllocator: React.FC<Props> = ({
  state,
  dispatch,
  holdings,
  selectedCompartmentId,
}) => {
  const [selectedSupport, setSelectedSupport] =
    useState<FinancialSupport | null>(null);
  const [pendingAllInAction, setPendingAllInAction] =
    useState<AllInConfirmAction | null>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);

  /* =========================================================
     COMPARTIMENTS VISIBLES
  ========================================================= */

  const compartments = useMemo(() => {
    return state.compartments
      .filter((c) =>
        selectedCompartmentId !== undefined
          ? c.compartmentId === selectedCompartmentId
          : true,
      )
      .map((c) => {
        const totalValue = c.supports.reduce(
          (sum, s) => sum + (s.existingValue ?? 0),
          0,
        );

        return {
          ...c,
          isDisabled: totalValue === 0, // 🔥 FIX FIABLE
        };
      });
  }, [state.compartments, selectedCompartmentId]);

  /* =========================================================
     ACTIONS
  ========================================================= */

  const setSourceAmount = (
    compartmentId: number,
    supportId: number,
    value: number,
  ) => {
    dispatch({
      type: "SET_SOURCE_AMOUNT",
      payload: { compartmentId, supportId, amount: value },
    });
  };

  const setTargetAmount = (
    compartmentId: number,
    supportId: number,
    value: number,
  ) => {
    dispatch({
      type: "SET_TARGET_WEIGHT", // ✅ FIX
      payload: { compartmentId, supportId, weight: value },
    });
  };

  const addTarget = (compartmentId: number) => {
    if (!selectedSupport) return;

    dispatch({
      type: "ADD_TARGET_SUPPORT",
      payload: {
        compartmentId,
        support: selectedSupport,
      },
    });

    setSelectedSupport(null);

    // 🔥 évite reset visuel
    setTimeout(() => {
      dispatch({ type: "RECOMPUTE_ALL" });
    }, 0);
  };

  const removeTarget = (compartmentId: number, supportId: number) => {
    dispatch({
      type: "REMOVE_TARGET_SUPPORT",
      payload: { compartmentId, supportId },
    });
  };

  const equilibrateAll = (compartmentId: number) => {
    dispatch({
      type: "EQUILIBRATE_TARGETS",
      payload: { compartmentId },
    });
  };

  const arbitrageAllInCompartment = (compartmentId: number) => {
    dispatch({
      type: "ARBITRATE_ALL_IN_COMPARTMENT",
      payload: { compartmentId },
    });
  };

  const arbitrageAllInVisibleCompartments = () => {
    dispatch({
      type: "ARBITRATE_ALL_IN_VISIBLE_COMPARTMENTS",
      payload: {
        compartmentIds: compartments.map((c) => c.compartmentId),
      },
    });
  };

  const confirmAllInVisible = () => {
    setPendingAllInAction({ type: "visible" });
  };

  const confirmAllInCompartment = (
    compartmentId: number,
    compartmentName: string,
  ) => {
    setPendingAllInAction({
      type: "compartment",
      compartmentId,
      compartmentName,
    });
  };

  const closeConfirmDialog = () => {
    setPendingAllInAction(null);
  };

  const handleConfirmAllIn = () => {
    if (!pendingAllInAction) return;

    if (pendingAllInAction.type === "visible") {
      arbitrageAllInVisibleCompartments();
    } else {
      arbitrageAllInCompartment(pendingAllInAction.compartmentId);
    }

    closeConfirmDialog();
  };

  /* =========================================================
     RENDER
  ========================================================= */

  return (
    <Stack spacing={6}>
      <HStack>
        <Button size="sm" colorScheme="purple" onClick={confirmAllInVisible}>
          Arbitrer 100% (compartiments visibles)
        </Button>
      </HStack>

      {compartments.map((comp) => {
        const sources = comp.supports.filter(
          (s) => s.flow === OperationFlow.SOURCE,
        );

        const targets = comp.supports.filter(
          (s) => s.flow === OperationFlow.TARGET,
        );

        const sourceRows = buildOperationRows(
          sources,
          comp.compartmentId,
          holdings,
          arbitrageRowMapper,
        );

        const targetRows = buildOperationRows(
          targets,
          comp.compartmentId,
          holdings,
          arbitrageRowMapper,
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
            isDisabled={comp.isDisabled} // 🔥 IMPORTANT
          >
            {/* ================= SOURCE ================= */}
            <Text fontWeight="bold" mb={2}>
              Supports à vendre
            </Text>

            <OperationTableBase
              rows={sourceRows}
              totalOperationAmount={0}
              blockExecutedAmount={0}
              executionBaseValue={0}
              operationMode={OperationMode.MANUAL}
              operationType="Arbitrage"
              onManualChange={(row: OperationRow, value: number) => {
                setSourceAmount(
                  row.meta.compartmentId,
                  row.meta.supportId,
                  value,
                );
              }}
              variant="source"
            />

            <Divider my={4} />

            {/* ================= TARGET ================= */}
            <Text fontWeight="bold" mb={2}>
              Supports à acheter
            </Text>

            {/* 🔥 BOUTON ÉQUILIBRER TOUT */}
            <HStack mb={3}>
              <Button
                size="sm"
                colorScheme="blue"
                onClick={() => equilibrateAll(comp.compartmentId)}
              >
                Équilibrer tout
              </Button>
              <Button
                size="sm"
                colorScheme="purple"
                onClick={() =>
                  confirmAllInCompartment(
                    comp.compartmentId,
                    comp.compartmentName,
                  )
                }
              >
                Arbitrer 100% du compartiment
              </Button>
            </HStack>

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
                onClick={() => addTarget(comp.compartmentId)}
              />
            </HStack>

            {/* TARGET TABLE */}
            <OperationTableBase
              rows={targetRows}
              totalOperationAmount={0}
              blockExecutedAmount={0}
              executionBaseValue={0}
              operationMode={OperationMode.MANUAL}
              operationType="Arbitrage"
              variant="target"
              onManualChange={(row: OperationRow, value: number) => {
                setTargetAmount(
                  row.meta.compartmentId,
                  row.meta.supportId,
                  value,
                );
              }}
              onDelete={(row: OperationRow) => {
                removeTarget(row.meta.compartmentId, row.meta.supportId);
              }}
              onExtraAction={(row) => {
                const support = targets.find(
                  (s) => s.supportId === row.meta.supportId,
                );
                const isLocked = support?.isLocked;

                return (
                  <HStack spacing={2}>
                    {/* ÉQUILIBRER */}
                    <Button
                      size="sm"
                      variant="ghost"
                      colorScheme="blue"
                      onClick={() =>
                        dispatch({
                          type: "EQUILIBRATE_TARGETS",
                          payload: {
                            compartmentId: row.meta.compartmentId,
                          },
                        })
                      }
                    >
                      Équilibrer
                    </Button>

                    {/* 🔥 LOCK BUTTON PRO */}
                    <Button
                      size="sm"
                      variant={isLocked ? "solid" : "outline"}
                      colorScheme={isLocked ? "green" : "orange"}
                      leftIcon={isLocked ? <LockIcon /> : <UnlockIcon />}
                      onClick={() =>
                        dispatch({
                          type: "TOGGLE_TARGET_LOCK",
                          payload: {
                            compartmentId: row.meta.compartmentId,
                            supportId: row.meta.supportId,
                          },
                        })
                      }
                    >
                      {isLocked ? "Verrouillé" : "Libre"}
                    </Button>
                  </HStack>
                );
              }}
            />
          </CompartmentCard>
        );
      })}

      <AlertDialog
        isOpen={pendingAllInAction !== null}
        leastDestructiveRef={cancelRef}
        onClose={closeConfirmDialog}
        isCentered
      >
        <AlertDialogOverlay>
          <AlertDialogContent>
            <AlertDialogHeader fontSize="lg" fontWeight="bold">
              Confirmer l'arbitrage 100%
            </AlertDialogHeader>

            <AlertDialogBody>
              {pendingAllInAction?.type === "visible"
                ? "Cette action va vendre 100% des supports source (hors cibles) dans tous les compartiments visibles, puis réallouer vers les cibles définies."
                : `Cette action va vendre 100% des supports source (hors cibles) du compartiment "${pendingAllInAction?.compartmentName}", puis réallouer vers ses cibles définies.`}
            </AlertDialogBody>

            <AlertDialogFooter>
              <Button ref={cancelRef} onClick={closeConfirmDialog}>
                Annuler
              </Button>
              <Button colorScheme="purple" onClick={handleConfirmAllIn} ml={3}>
                Confirmer
              </Button>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialogOverlay>
      </AlertDialog>
    </Stack>
  );
};

export default ArbitrageManualAllocator;
