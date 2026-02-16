import {
  Box,
  Input,
  Spinner,
  Stack,
  Text,
  useRadioGroup,
  Wrap,
  WrapItem,
} from "@chakra-ui/react";
import { useEffect, useMemo } from "react";
import Contract from "../../../../entities/Contract";
import useEntities from "../../../../hooks/useEntities";
import { ENDPOINTS } from "../../../../services/constants";
import MyRadio from "../../../Commons/Basic/MyRadio";
import {
  EnrichedWithdrawalAllocation,
  useWithdrawalDistribution,
} from "./useWithdrawalDistribution";
import { useWithdrawalReducer } from "./useWithdrawalReducer";
import { WithdrawalInputMode, WithdrawalScope } from "./withdrawal.types";
import {
  computeAmountFromPercentage,
  computeCompartmentProrata,
  computeGlobalProrata,
  computeSupportWithdrawal,
} from "./withdrawalCalculations";
import WithdrawalTable from "./WithdrawalTable";

interface Props {
  contract: Contract;
}

const WithdrawalSupportAllocator: React.FC<Props> = ({ contract }) => {
  /* =========================================
     🔹 STATE
  ========================================= */

  const [state, dispatch] = useWithdrawalReducer({
    scope: "GLOBAL",
    inputMode: "AMOUNT",
    amount: 0,
    percentage: 0,
    allocations: [],
    validationErrors: [],
  });

  /* =========================================
     🔹 HOLDINGS
  ========================================= */

  const { data: holdingsData = [], isLoading } = useEntities<{
    supportId: number;
    pru: number | null;
    performancePercent: number | null;
  }>({
    endpoint: `${ENDPOINTS.CONTRACTS}/${contract.id}/holdings`,
    enabled: !!contract.id,
    queryKey: ["contract-holdings", contract.id],
  });

  const holdings = useMemo(() => {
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

  /* =========================================
     🔹 MONTANT EFFECTIF
  ========================================= */

  const effectiveAmount =
    state.inputMode === "PERCENTAGE" && state.percentage
      ? computeAmountFromPercentage(state.percentage, contract.currentValue)
      : (state.amount ?? 0);

  const isInvalid =
    !effectiveAmount ||
    effectiveAmount <= 0 ||
    effectiveAmount > contract.currentValue;

  useEffect(() => {
    if (isInvalid) {
      dispatch({ type: "SET_ALLOCATIONS", payload: [] });
      return;
    }

    if (state.scope === "GLOBAL") {
      dispatch({
        type: "APPLY_PRORATA",
        payload: computeGlobalProrata(
          contract.compartments ?? [],
          effectiveAmount,
        ),
      });
    }

    if (state.scope === "COMPARTMENT" && state.selectedCompartmentId) {
      dispatch({
        type: "APPLY_PRORATA",
        payload: computeCompartmentProrata(
          contract.compartments ?? [],
          state.selectedCompartmentId,
          effectiveAmount,
        ),
      });
    }

    if (state.scope === "SUPPORT" && state.selectedSupportId) {
      dispatch({
        type: "APPLY_PRORATA",
        payload: computeSupportWithdrawal(
          contract.compartments ?? [],
          state.selectedSupportId,
          effectiveAmount,
        ),
      });
    }
  }, [
    state.scope,
    state.selectedCompartmentId,
    state.selectedSupportId,
    state.amount,
    state.percentage,
    effectiveAmount,
    isInvalid,
    contract.compartments,
  ]);

  /* =========================================
     🔹 DISTRIBUTION
  ========================================= */

  const { enriched, belowMinExists } = useWithdrawalDistribution(
    state.allocations,
    "amount",
  );

  /* =========================================
     🔹 ENRICHISSEMENT HOLDINGS
  ========================================= */

  const enrichedWithHoldings: EnrichedWithdrawalAllocation[] = useMemo(() => {
    return enriched.map((e) => {
      const holding = holdings[e.supportId];

      return {
        ...e,
        pru: holding?.pru ?? e.pru ?? undefined,
        performance: holding?.performance ?? e.performance ?? undefined,
      };
    });
  }, [enriched, holdings]);

  /* =========================================
     🔹 GROUPING PAR COMPARTIMENT (RESTAURÉ)
  ========================================= */

  const groupedData = useMemo(() => {
    if (!enrichedWithHoldings.length) return [];

    const map = new Map<
      number,
      {
        id: number;
        label: string;
        supports: EnrichedWithdrawalAllocation[];
      }
    >();

    enrichedWithHoldings.forEach((e) => {
      const compId = e.compartmentId ?? 0;
      const compLabel =
        e.compartmentLabel ??
        contract.compartments?.find((c) => c.id === compId)?.label ??
        "Global";

      if (!map.has(compId)) {
        map.set(compId, {
          id: compId,
          label: compLabel,
          supports: [],
        });
      }

      map.get(compId)!.supports.push(e);
    });

    return Array.from(map.values());
  }, [enrichedWithHoldings, contract.compartments]);

  /* =========================================
   🔹 MODE DE RACHAT (RADIO)
========================================= */

  const { getRootProps, getRadioProps } = useRadioGroup({
    name: "withdrawal-scope",
    value: state.scope,
    onChange: (value) =>
      dispatch({
        type: "SET_SCOPE",
        payload: value as WithdrawalScope,
      }),
  });

  const group = getRootProps();

  /* =========================================
     🔹 RENDER
  ========================================= */

  return (
    <Box p={4} borderWidth="1px" borderRadius="md">
      <Stack spacing={4}>
        {/* Scope */}
        <Box>
          <Text mb={2}>Mode de rachat</Text>
          <Wrap {...group} spacing="10px">
            <WrapItem>
              <MyRadio {...getRadioProps({ value: "GLOBAL" })}>Global</MyRadio>
            </WrapItem>

            <WrapItem>
              <MyRadio {...getRadioProps({ value: "COMPARTMENT" })}>
                Compartiment
              </MyRadio>
            </WrapItem>

            <WrapItem>
              <MyRadio {...getRadioProps({ value: "SUPPORT" })}>
                Support
              </MyRadio>
            </WrapItem>
          </Wrap>
        </Box>

        {/* 🔥 Sélection du compartiment */}
        {state.scope === "COMPARTMENT" && (
          <Box mt={3}>
            <Text mb={2}>Choisir un compartiment</Text>

            <Wrap spacing="10px">
              {contract.compartments?.map((comp) => (
                <WrapItem key={comp.id}>
                  <MyRadio
                    isChecked={state.selectedCompartmentId === comp.id}
                    onChange={() =>
                      dispatch({
                        type: "SET_COMPARTMENT",
                        payload: comp.id,
                      })
                    }
                  >
                    {comp.label}
                  </MyRadio>
                </WrapItem>
              ))}
            </Wrap>
          </Box>
        )}

        {/* Input mode */}
        {/* Type de saisie */}
        <Box>
          <Text mb={2}>Type de saisie</Text>

          {(() => {
            const { getRootProps, getRadioProps } = useRadioGroup({
              name: "withdrawal-input-mode",
              value: state.inputMode,
              onChange: (value) =>
                dispatch({
                  type: "SET_INPUT_MODE",
                  payload: value as WithdrawalInputMode,
                }),
            });

            const group = getRootProps();

            return (
              <Wrap {...group} spacing="10px">
                <WrapItem>
                  <MyRadio {...getRadioProps({ value: "AMOUNT" })}>
                    En montant
                  </MyRadio>
                </WrapItem>

                <WrapItem>
                  <MyRadio {...getRadioProps({ value: "PERCENTAGE" })}>
                    En pourcentage
                  </MyRadio>
                </WrapItem>
              </Wrap>
            );
          })()}
        </Box>

        {state.inputMode === "AMOUNT" && (
          <Box>
            <Text mb={1}>Montant</Text>
            <Input
              type="number"
              value={state.amount}
              onChange={(e) =>
                dispatch({
                  type: "SET_AMOUNT",
                  payload: Number(e.target.value) || 0,
                })
              }
            />
          </Box>
        )}

        {state.inputMode === "PERCENTAGE" && (
          <Box>
            <Text mb={1}>Pourcentage (%)</Text>
            <Input
              type="number"
              value={state.percentage}
              onChange={(e) =>
                dispatch({
                  type: "SET_PERCENTAGE",
                  payload: Number(e.target.value) || 0,
                })
              }
              max={100}
              min={0}
            />
          </Box>
        )}

        {isLoading && <Spinner />}

        {/* 🔥 SPLIT PAR COMPARTIMENT RESTAURÉ */}
        {groupedData.map((group) => (
          <Box key={group.id} mt={4}>
            <Text fontWeight="bold" mb={2}>
              {group.label}
            </Text>

            <WithdrawalTable
              supports={group.supports}
              requestedAmount={effectiveAmount}
              contractCurrentValue={contract.currentValue}
            />
          </Box>
        ))}

        {belowMinExists && (
          <Box mt={3} p={3} bg="red.50" color="red.700" fontWeight="bold">
            ⚠️ Un ou plusieurs supports passeraient sous le minimum.
          </Box>
        )}
      </Stack>
    </Box>
  );
};

export default WithdrawalSupportAllocator;
