import {
  Box,
  Stack,
  AlertDialog,
  AlertDialogBody,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogContent,
  AlertDialogOverlay,
  Button,
} from "@chakra-ui/react";
import { useEffect, useMemo, useRef, useState } from "react";

import Contract from "../../../../entities/Contract";
import useEntities from "../../../../hooks/useEntities";
import { ENDPOINTS } from "../../../../services/constants";
import {
  getAllocationLabel,
  OperationType,
} from "../../../../utils/operationLabels";
import {
  BaseCompartment,
  BaseSummary,
  BaseSupportLine,
  OperationCategory,
} from "../OperationCore/operation.types";

import AmountInput from "../OperationUI/Components/AmountInput";
import CompartmentSelector from "../OperationUI/Components/CompartmentSelector";
import ScopeSelector from "../OperationUI/Components/ScopeSelector";
import { OperationMode } from "../OperationCore/operation.enums";
import { getOperationCategory } from "../OperationCore/operation.category";
import { OperationForm } from "../../../../datas/dataOperations";
import { extractAllocationsFromState } from "../OperationCore/operation.mapper";

/* =========================================================
TYPES
========================================================= */

export interface BaseAllocatorState<
  TSupport extends BaseSupportLine = BaseSupportLine,
> {
  compartments: BaseCompartment<TSupport>[];
  summary: BaseSummary;
  validationErrors?: string[];
}

export interface ManualComponentProps<
  TState extends BaseAllocatorState<BaseSupportLine>,
> {
  state: TState;
  dispatch: React.Dispatch<{ type: string; payload?: unknown }>;
  contract: Contract;
  operationType: OperationType;
  selectedCompartmentId?: number;
  onSelectCompartment: (id?: number) => void;
  holdings: Record<number, { pru?: number; performance?: number }>;
}

export interface TableComponentProps<
  TState extends BaseAllocatorState<BaseSupportLine>,
> {
  state: TState;
  dispatch: React.Dispatch<{ type: string; payload?: unknown }>;
  holdings: Record<number, { pru?: number; performance?: number }>;
  selectedCompartmentId?: number;
  initialContractValue: number;
  operationType: OperationType;
  operationMode: OperationMode;
  totalOperationAmount: number;
}

interface Props<TState extends BaseAllocatorState<BaseSupportLine>> {
  contract: Contract;
  operationType: OperationType;
  setEntityForm: (
    form: OperationForm | ((prev: OperationForm) => OperationForm),
  ) => void;
  reducerHook: (initialState: TState) => {
    state: TState;
    dispatch: React.Dispatch<{ type: string; payload?: unknown }>;
  };
  TableComponent: React.FC<TableComponentProps<TState>>;
  ManualComponent?: React.FC<ManualComponentProps<TState>>;
  createInitialState: (contract: Contract) => TState;
}

/* ========================================================= */

function OperationSupportAllocator<TState extends BaseAllocatorState>({
  contract,
  operationType,
  setEntityForm,
  reducerHook,
  TableComponent,
  ManualComponent,
  createInitialState,
}: Props<TState>) {
  /* ================= MODE ================= */

  const [operationMode, setOperationMode] = useState<OperationMode>(
    OperationMode.GLOBAL, // 🔥 PAR DEFAUT → GLOBAL
  );

  const [selectedCompartmentId, setSelectedCompartmentId] = useState<number>();

  /* ================= DIALOG ================= */

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [pendingCompartmentId, setPendingCompartmentId] = useState<number>();

  const cancelRef = useRef<HTMLButtonElement>(null);
  const isResettingRef = useRef(false);

  const category: OperationCategory = getOperationCategory(operationType);
  const isArbitrage = category === OperationCategory.ARBITRAGE;

  /* ================= HOLDINGS ================= */

  const { data: holdingsData = [] } = useEntities<{
    supportId: number;
    pru: number | null;
    performancePercent: number | null;
  }>({
    endpoint: `${ENDPOINTS.CONTRACTS}/${contract.id}/holdings`,
    enabled: !!contract.id,
    queryKey: ["contract-holdings", contract.id],
  });

  const holdingsMap = useMemo(() => {
    return Object.fromEntries(
      holdingsData.map((h) => [
        h.supportId,
        {
          pru: h.pru ?? undefined,
          performance: h.performancePercent ?? undefined,
        },
      ]),
    );
  }, [holdingsData]);

  /* ================= INITIAL STATE SAFE ================= */

  const initialState = useMemo(() => {
    return createInitialState(contract);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // 🔥 UNE SEULE FOIS

  /* ================= REDUCER ================= */

  const { state, dispatch } = reducerHook(initialState);

  const isHydratedRef = useRef(false);

  useEffect(() => {
    if (operationMode === OperationMode.GLOBAL) {
      setSelectedCompartmentId(undefined);
    }
  }, [operationMode]);

  useEffect(() => {
    if (!contract?.compartments?.length) return;
    if (isHydratedRef.current) return;

    dispatch({
      type: "INIT",
      payload: createInitialState(contract),
    });

    isHydratedRef.current = true;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [contract]);

  /* ================= AMOUNT ================= */

  const [allocationAmount, setAllocationAmount] = useState<number>(0);

  /* ================= COMPUTE ================= */

  useEffect(() => {
    if (!state?.compartments) return;

    if (isResettingRef.current) {
      isResettingRef.current = false;
      return;
    }

    // 🔥 mode manuel = ZERO recalcul auto
    if (operationMode === OperationMode.MANUAL) return;

    const payload = {
      amount: allocationAmount ?? 0,
      selectedCompartmentId:
        operationMode === OperationMode.COMPARTMENT
          ? selectedCompartmentId
          : undefined,
    };

    dispatch({
      type: isArbitrage ? "SET_ARBITRAGE_AMOUNT" : "SET_TOTAL_AMOUNT",
      payload,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [allocationAmount, operationMode, selectedCompartmentId, operationType]);

  /* ======================================================
   🔥 SYNC STATE → ENTITY FORM (CRITIQUE)
====================================================== */

  useEffect(() => {
    if (!state?.compartments) return;

    // 🔥 mapper = source de vérité
    const allocations = extractAllocationsFromState(
      state.compartments,
      category,
    );

    // 🔥 anti-doublon simple
    const map = new Map<string, (typeof allocations)[number]>();

    for (const a of allocations) {
      const key = `${a.supportId}_${a.compartmentId}_${a.flow ?? ""}`;

      if (!map.has(key)) {
        map.set(key, { ...a });
      } else {
        const existing = map.get(key)!;
        existing.amount = (existing.amount ?? 0) + (a.amount ?? 0);
      }
    }

    const finalAllocations = Array.from(map.values());

    const totalAmount = finalAllocations.reduce(
      (sum, a) => sum + (a.amount ?? 0),
      0,
    );

    setEntityForm((prev: OperationForm) => ({
      ...prev,
      amount: totalAmount,
      allocations: finalAllocations,
      compartmentId: null,
    }));
  }, [state, category, setEntityForm]);

  /* ================= MANUAL SUMMARY ================= */

  const effectiveSummary = useMemo(() => {
    if (!state) return null;
    if (operationMode !== OperationMode.MANUAL) return state.summary;

    const compartments =
      selectedCompartmentId !== undefined
        ? state.compartments.filter(
            (c) => c.compartmentId === selectedCompartmentId,
          )
        : state.compartments;

    let totalAmount = 0;
    let totalShares = 0;
    let totalValue = 0;

    type ExtendedSupport = BaseSupportLine & {
      operationAmount?: number;
      contributionAmount?: number;
      withdrawalAmount?: number;
      arbitrageAmount?: number;
      operationShares?: number;
      contributionShares?: number;
      withdrawalShares?: number;
      arbitrageShares?: number;
      newTotalValue?: number;
    };

    compartments.forEach((c) => {
      c.supports.forEach((s) => {
        const support = s as ExtendedSupport;
        const amount =
          support.operationAmount ??
          support.contributionAmount ??
          support.withdrawalAmount ??
          support.arbitrageAmount ??
          0;

        const shares =
          support.operationShares ??
          support.contributionShares ??
          support.withdrawalShares ??
          support.arbitrageShares ??
          0;

        totalAmount += amount;
        totalShares += shares;
        totalValue += support.newTotalValue ?? support.existingValue ?? 0;
      });
    });

    return {
      ...state.summary,
      totalAmount,
      totalShares,
      totalValue,
    };
  }, [state, operationMode, selectedCompartmentId]);

  /* ================= ACTIONS ================= */

  const applyCompartmentChange = (id?: number) => {
    isResettingRef.current = true;

    dispatch({
      type: "INIT",
      payload: createInitialState(contract),
    });

    setSelectedCompartmentId(id);

    // 🔥 FORCE RECOMPUTE IMMÉDIAT
    setTimeout(() => {
      dispatch({
        type: isArbitrage ? "SET_ARBITRAGE_AMOUNT" : "SET_TOTAL_AMOUNT",
        payload: {
          amount: allocationAmount ?? 0,
          selectedCompartmentId:
            operationMode === OperationMode.COMPARTMENT ? id : undefined,
        },
      });
    }, 0);
  };

  const handleCompartmentSelect = (id?: number) => {
    if (id === selectedCompartmentId) return;

    if (
      operationMode === OperationMode.MANUAL &&
      (effectiveSummary?.totalAmount ?? 0) > 0
    ) {
      setPendingCompartmentId(id);
      setIsDialogOpen(true);
      return;
    }

    applyCompartmentChange(id);
  };

  const handleConfirm = () => {
    applyCompartmentChange(pendingCompartmentId);

    setPendingCompartmentId(undefined);
    setIsDialogOpen(false);
  };

  const handleCancel = () => {
    setPendingCompartmentId(undefined);
    setIsDialogOpen(false);
  };

  const handleAmountChange = (value: number) => {
    setAllocationAmount(value);
  };

  /* ================= RENDER ================= */

  return (
    <Box p={6}>
      <Stack spacing={6}>
        <ScopeSelector value={operationMode} onChange={setOperationMode} />

        {(operationMode === OperationMode.COMPARTMENT ||
          operationMode === OperationMode.MANUAL) && (
          <CompartmentSelector
            compartments={contract.compartments ?? []}
            selectedId={selectedCompartmentId}
            onSelect={handleCompartmentSelect}
            totalContractValue={contract.currentValue ?? 0}
            operationMode={operationMode}
            category={category} // 🔥 PASSAGE DE LA CATÉGORIE POUR RÈGLES D'AFFICHAGE
          />
        )}

        <AmountInput
          label={getAllocationLabel(operationType)}
          value={
            operationMode === OperationMode.MANUAL
              ? (effectiveSummary?.totalAmount ?? 0)
              : allocationAmount
          }
          onChange={handleAmountChange}
          isReadOnly={operationMode === OperationMode.MANUAL}
          placeholder={
            operationMode === OperationMode.MANUAL ? "" : "Saisir un montant"
          }
        />

        {operationMode === OperationMode.MANUAL && ManualComponent ? (
          <ManualComponent
            state={state}
            dispatch={dispatch}
            contract={contract}
            operationType={operationType}
            selectedCompartmentId={selectedCompartmentId}
            onSelectCompartment={handleCompartmentSelect}
            holdings={holdingsMap}
          />
        ) : (
          <TableComponent
            state={state}
            dispatch={dispatch}
            holdings={holdingsMap}
            selectedCompartmentId={selectedCompartmentId}
            initialContractValue={contract.currentValue ?? 0}
            operationType={operationType}
            operationMode={operationMode}
            totalOperationAmount={
              operationMode === OperationMode.MANUAL
                ? (effectiveSummary?.totalAmount ?? 0)
                : allocationAmount
            }
          />
        )}
      </Stack>

      <AlertDialog
        isOpen={isDialogOpen}
        leastDestructiveRef={cancelRef}
        onClose={handleCancel}
        isCentered
      >
        <AlertDialogOverlay>
          <AlertDialogContent>
            <AlertDialogHeader fontSize="lg" fontWeight="bold">
              Changer de compartiment
            </AlertDialogHeader>

            <AlertDialogBody>
              Les montants saisis et les supports cible sélectionnés vont être
              réinitialisés. Voulez-vous continuer ?
            </AlertDialogBody>

            <AlertDialogFooter>
              <Button ref={cancelRef} onClick={handleCancel}>
                Annuler
              </Button>
              <Button colorScheme="red" onClick={handleConfirm} ml={3}>
                Confirmer
              </Button>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialogOverlay>
      </AlertDialog>
    </Box>
  );
}

export default OperationSupportAllocator;
