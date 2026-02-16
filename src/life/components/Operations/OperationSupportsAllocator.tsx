import { AddIcon, DeleteIcon } from "@chakra-ui/icons";
import {
  Badge,
  Box,
  Button,
  HStack,
  IconButton,
  Input,
  Select,
  Table,
  Tbody,
  Td,
  Text,
  Th,
  Thead,
  Tr,
  useColorModeValue,
} from "@chakra-ui/react";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import { dateFrench } from "../../../common/functions/functions";

import Contract from "../../entities/Contract";
import FinancialSupport from "../../entities/FinancialSupport";
import { OperationSupportAllocation } from "../../entities/OperationSupportAllocation";
import SupportWithHoldings from "../../entities/SupportWithHoldings";
import { baseLife, EXTENDED_ENDPOINTS } from "../../services/constants";
import Typeahead from "../Commons/Basic/Typeahead";
import useEntities from "../../hooks/useEntities";
import { formatEuro, formatShares } from "../../functions/functions";

interface Props {
  mode: "amount" | "percentage" | "shares";
  setMode: (val: "amount" | "percentage" | "shares") => void;
  allocations: OperationSupportAllocation[];
  setAllocations: (a: OperationSupportAllocation[]) => void;
  operationAmount: number;
  availableSupports: SupportWithHoldings[];
  operationType: string;
  contractCurrentValue: number;
  allowNewSupports: boolean;
  contract?: Contract;
  onBelowMinChange?: (hasBelowMin: boolean) => void;
  withdrawalMode: "bySupport" | "byCompartment" | "byPercentage";
  setWithdrawalMode: (
    m: "bySupport" | "byCompartment" | "byPercentage",
  ) => void;
  onCompartmentChange?: (compartmentId: number | null) => void;
}

interface SupportHolding {
  supportId: number;
  support: FinancialSupport;
  compartmentId?: number | null;
  currentShares?: number;
  currentAmount?: number;
  navAtOperation?: number | null;
  navDateAtOperation?: Date | null;
  compartments?: number[];
  isMultiCompartment?: boolean;
}

const COLORS = ["#0088FE", "#00C49F", "#FFBB28", "#FF8042", "#9933FF"];

const mapSupportWithHoldingsToAllocation = (
  s: any,
): OperationSupportAllocation => {
  return {
    supportId: s.supportId,
    support: {
      id: s.supportId,
      isin: s.isin,
      label: s.label,
      lastValuationAmount: s.vl,
      lastValuationDate: s.dateVL,
    } as FinancialSupport,
    percentage: 0,
    amount: 0,
    currentShares: s.currentShares ?? 0,
    currentAmount: s.currentAmount ?? 0,
    navAtOperation: s.vl ?? null,
    navDateAtOperation: s.dateVL ? new Date(s.dateVL) : null,
  } as OperationSupportAllocation;
};

const hasUserInput = (allocs: OperationSupportAllocation[]) =>
  allocs.some(
    (a) =>
      (a.amount ?? 0) > 0 || (a.percentage ?? 0) > 0 || (a.shares ?? 0) > 0,
  );

const OperationSupportsAllocator = ({
  mode,
  setMode,
  allocations,
  setAllocations,
  operationAmount,
  availableSupports,
  operationType,
  contractCurrentValue,
  allowNewSupports,
  contract,
  onBelowMinChange,
  withdrawalMode,
  setWithdrawalMode,
  onCompartmentChange,
}: Props) => {
  const [newSupport, setNewSupport] = useState<FinancialSupport | null>(null);
  const [selectedCompartmentId, setSelectedCompartmentId] = useState<
    number | null
  >(null);
  const [globalPercentage, setGlobalPercentage] = useState<number>(0);

  const isWithdrawal = useMemo(
    () =>
      ["PartialWithdrawal", "ScheduledWithdrawal", "TotalWithdrawal"].includes(
        operationType,
      ),
    [operationType],
  );
  const sign = isWithdrawal ? -1 : 1;

  const bgBox = useColorModeValue("gray.50", "gray.800");
  const borderBox = useColorModeValue("gray.200", "gray.600");

  const { data: compartmentSupports } = useEntities<SupportWithHoldings>({
    endpoint: `/contracts/${contract?.id}/available-supports`,
    enabled:
      withdrawalMode === "byCompartment" &&
      !!contract?.id &&
      !!selectedCompartmentId,
    params: { compartmentId: selectedCompartmentId },
    queryKey: [
      "available-supports",
      contract?.id,
      selectedCompartmentId ?? undefined,
    ],
  });

  // ------------------------------------------------------------
  // ✅ INIT VERSEMENT : pré-remplir les supports existants (avant)
  // ------------------------------------------------------------
  useEffect(() => {
    if (isWithdrawal) return;
    if (!availableSupports?.length) return;

    // si l'utilisateur a déjà saisi → ne pas écraser
    if (allocations.length > 0 && hasUserInput(allocations)) return;

    // on veut voir "Avant" réel : currentShares/currentAmount viennent de availableSupports
    const updated = availableSupports.map(mapSupportWithHoldingsToAllocation);
    setAllocations(updated);
  }, [isWithdrawal, availableSupports]); // volontairement pas allocations/setAllocations pour éviter boucle

  // ------------------------------------------------------------
  // ✅ INIT RACHAT bySupport : ton merge (mais sans reset user)
  // ------------------------------------------------------------
  useEffect(() => {
    if (!isWithdrawal) return;
    if (withdrawalMode !== "bySupport") return;
    if (!availableSupports?.length) return;

    // si l'utilisateur a déjà saisi → ne pas écraser
    if (allocations.length > 0 && hasUserInput(allocations)) return;

    const holdingsFromApi: SupportHolding[] = availableSupports.map(
      (s: any) => ({
        supportId: s.supportId,
        support: {
          id: s.supportId,
          isin: s.isin,
          label: s.label,
          lastValuationAmount: s.vl,
          lastValuationDate: s.dateVL,
        } as FinancialSupport,
        currentShares: s.currentShares ?? 0,
        currentAmount: s.currentAmount ?? 0,
        compartmentId: s.compartmentId ?? null,
        navAtOperation: s.vl ?? 0,
        navDateAtOperation: s.dateVL ? new Date(s.dateVL) : null,
      }),
    );

    const supportsFromContract: SupportHolding[] =
      contract?.compartments?.flatMap((c) =>
        (c.supports ?? []).map((s: any) => ({
          supportId: s.supportId ?? s.support?.id ?? 0,
          support: s.support ?? s,
          currentShares: s.currentShares ?? 0,
          currentAmount: s.currentAmount ?? 0,
          compartmentId: c.id,
          navAtOperation: s.support?.lastValuationAmount ?? 0,
          navDateAtOperation: s.support?.lastValuationDate
            ? new Date(s.support.lastValuationDate)
            : null,
        })),
      ) ?? [];

    const availableIds = new Set(holdingsFromApi.map((h) => h.supportId));
    const filteredSupportsFromContract = supportsFromContract.filter(
      (s) => !availableIds.has(s.supportId),
    );

    const mergedMap = new Map<number, SupportHolding>();

    [...holdingsFromApi, ...filteredSupportsFromContract].forEach((h) => {
      if (!h.supportId) return;
      const existing = mergedMap.get(h.supportId);

      if (existing) {
        const compartments = new Set([
          ...(existing.compartments ?? []),
          ...(h.compartments ?? []),
          ...(h.compartmentId ? [h.compartmentId] : []),
        ]);
        existing.compartments = Array.from(compartments);
        existing.isMultiCompartment = existing.compartments.length > 1;
      } else {
        mergedMap.set(h.supportId, {
          ...h,
          compartments: h.compartmentId ? [h.compartmentId] : [],
          isMultiCompartment: false,
        });
      }
    });

    const mergedHoldings = Array.from(mergedMap.values());

    const updated = mergedHoldings.map((h) => ({
      supportId: h.supportId,
      support: h.support,
      currentShares: h.currentShares ?? 0,
      currentAmount: h.currentAmount ?? 0,
      navAtOperation: h.navAtOperation,
      navDateAtOperation: h.navDateAtOperation,
      percentage: 0,
      amount: 0,
    })) as OperationSupportAllocation[];

    setAllocations(updated);
  }, [isWithdrawal, withdrawalMode, availableSupports, contract]); // volontairement pas allocations

  // ------------------------------------------------------------
  // ✅ INIT RACHAT byCompartment
  // ------------------------------------------------------------
  useEffect(() => {
    if (withdrawalMode !== "byCompartment") return;
    if (!compartmentSupports?.length) return;

    // si l'utilisateur a déjà saisi → ne pas écraser
    if (allocations.length > 0 && hasUserInput(allocations)) return;

    const updated = compartmentSupports.map(mapSupportWithHoldingsToAllocation);
    setAllocations(updated);
  }, [withdrawalMode, compartmentSupports]);

  // ------------------------------------------------------------
  // ✅ INIT RACHAT byPercentage
  // ------------------------------------------------------------
  useEffect(() => {
    if (withdrawalMode !== "byPercentage") return;
    const amount = (globalPercentage / 100) * contractCurrentValue;
    setAllocations([
      {
        supportId: 0,
        percentage: globalPercentage,
        amount,
      } as OperationSupportAllocation,
    ]);
  }, [withdrawalMode, globalPercentage, contractCurrentValue, setAllocations]);

  const handleAddSupport = useCallback(() => {
    if (!newSupport?.id) return;
    if (allocations.some((a) => a.supportId === newSupport.id)) return;

    setAllocations([
      ...allocations,
      {
        supportId: newSupport.id,
        support: newSupport,
        percentage: 0,
        amount: 0,
        navAtOperation: newSupport.lastValuationAmount ?? null,
        navDateAtOperation: newSupport.lastValuationDate
          ? new Date(newSupport.lastValuationDate)
          : new Date(),
      } as OperationSupportAllocation,
    ]);
    setNewSupport(null);
  }, [newSupport, allocations, setAllocations]);

  const handleRemoveSupport = useCallback(
    (index: number) => {
      setAllocations(allocations.filter((_, i) => i !== index));
    },
    [allocations, setAllocations],
  );

  const enrichedAllocations = useMemo(() => {
    return allocations.map((a) => {
      const nav = a.navAtOperation ?? a.support?.lastValuationAmount ?? 0;
      const pct = a.percentage ?? 0;

      const calcAmount =
        mode === "percentage"
          ? (pct / 100) * operationAmount
          : mode === "shares"
            ? (a.shares ?? 0) * nav
            : (a.amount ?? 0);

      const shares =
        mode === "shares"
          ? Number((a.shares ?? 0).toFixed(4))
          : nav > 0
            ? Number((calcAmount / nav).toFixed(4))
            : 0;

      const beforeShares = a.currentShares ?? 0;
      const beforeAmount = a.currentAmount ?? 0;

      const afterShares = beforeShares + sign * shares;
      const afterAmount = beforeAmount + sign * calcAmount;

      const belowMin = isWithdrawal && calcAmount > 0 && afterAmount < 50;

      return {
        ...a,
        navAtOperation: nav,
        beforeShares,
        beforeAmount,
        afterShares,
        afterAmount,
        calculatedAmount: calcAmount,
        nbParts: shares,
        belowMin,
      };
    });
  }, [allocations, mode, operationAmount, sign, isWithdrawal]);

  const belowMinExists = enrichedAllocations.some((a) => a.belowMin);
  useEffect(() => {
    onBelowMinChange?.(belowMinExists);
  }, [belowMinExists, onBelowMinChange]);

  const actionLabel = isWithdrawal ? "Rachat" : "Versement";

  const handleBalance = useCallback(() => {
    const n = allocations.length;
    if (n === 0) return;

    if (mode === "percentage") {
      const base = Math.floor(100 / n);
      const remainder = 100 - base * n;
      setAllocations(
        allocations.map((a, i) => {
          const pct = i === 0 ? base + remainder : base;
          return {
            ...a,
            percentage: pct,
            amount: (pct / 100) * operationAmount,
          };
        }),
      );
    } else {
      const base = Math.floor(operationAmount / n);
      const remainder = operationAmount - base * n;
      setAllocations(
        allocations.map((a, i) => {
          const amt = i === 0 ? base + remainder : base;
          return {
            ...a,
            amount: amt,
            percentage: operationAmount ? (amt / operationAmount) * 100 : 0,
          };
        }),
      );
    }
  }, [allocations, mode, operationAmount, setAllocations]);

  return (
    <Box
      borderWidth="1px"
      borderRadius="lg"
      p={4}
      shadow="sm"
      bg={bgBox}
      borderColor={borderBox}
    >
      {isWithdrawal && (
        <HStack mb={4}>
          <Text>Mode de rachat :</Text>
          <Select
            value={withdrawalMode}
            onChange={(e) =>
              setWithdrawalMode(e.target.value as typeof withdrawalMode)
            }
            w="250px"
          >
            <option value="bySupport">Par support</option>
            <option value="byCompartment">Par compartiment</option>
            <option value="byPercentage">Par pourcentage global</option>
          </Select>
        </HStack>
      )}

      {withdrawalMode === "byCompartment" &&
        (contract?.compartments?.length ?? 0) > 0 && (
          <Select
            placeholder="Choisir un compartiment"
            value={selectedCompartmentId ?? ""}
            onChange={(e) => {
              const id = Number(e.target.value);
              setSelectedCompartmentId(id);
              onCompartmentChange?.(id);
            }}
            mb={4}
          >
            {(contract?.compartments ?? []).map((c) => (
              <option key={c.id} value={c.id}>
                {c.label}
              </option>
            ))}
          </Select>
        )}

      {withdrawalMode === "byPercentage" && (
        <HStack mb={4}>
          <Text>Pourcentage global à racheter :</Text>
          <Input
            type="number"
            w="100px"
            value={globalPercentage}
            onChange={(e) => setGlobalPercentage(Number(e.target.value) || 0)}
          />
          <Text>% du contrat ({formatEuro(contractCurrentValue)})</Text>
        </HStack>
      )}

      {allowNewSupports && withdrawalMode === "bySupport" && (
        <HStack mb={4}>
          <Box flex="1">
            <Typeahead<FinancialSupport>
              placeholder="Rechercher un support (libellé ou ISIN)..."
              apiEndpoint={`${baseLife.baseURL}${EXTENDED_ENDPOINTS.FINANCIALSUPPORTS_TYPEAHEAD}`}
              onSelectTypeahead={(s) => setNewSupport(s ?? null)}
              selectedItem={
                newSupport ? `${newSupport.label} (${newSupport.isin})` : ""
              }
              renderTypeahead={(s: FinancialSupport) => (
                <Box p={2}>
                  {s.label} ({s.isin})
                </Box>
              )}
            />
          </Box>
          <IconButton
            aria-label="Ajouter"
            icon={<AddIcon />}
            onClick={handleAddSupport}
            colorScheme="green"
            size="sm"
          />
        </HStack>
      )}

      {(withdrawalMode === "bySupport" ||
        withdrawalMode === "byCompartment") && (
        <HStack mb={3} justify="space-between">
          <HStack>
            <Text>Mode :</Text>
            <Select
              value={mode}
              onChange={(e) => setMode(e.target.value as typeof mode)}
              w="180px"
            >
              <option value="percentage">%</option>
              <option value="amount">Montant (€)</option>
              <option value="shares">Parts</option>
            </Select>
          </HStack>
          <Button size="sm" colorScheme="blue" onClick={handleBalance}>
            ⚖️ Équilibrer
          </Button>
        </HStack>
      )}

      {(withdrawalMode === "bySupport" ||
        withdrawalMode === "byCompartment") && (
        <Box maxH="350px" overflowY="auto" borderWidth="1px" borderRadius="md">
          <Table size="sm" variant="striped">
            <Thead>
              <Tr>
                <Th rowSpan={2}>ISIN</Th>
                <Th rowSpan={2}>Libellé</Th>
                <Th rowSpan={2} isNumeric>
                  VL
                </Th>
                <Th colSpan={2} textAlign="center">
                  Avant
                </Th>
                <Th colSpan={1} textAlign="center">
                  {actionLabel}
                </Th>
                <Th colSpan={2} textAlign="center">
                  Après (estimé)
                </Th>
                {allowNewSupports && <Th rowSpan={2} />}
              </Tr>
              <Tr>
                <Th isNumeric>Parts</Th>
                <Th isNumeric>Montant (€)</Th>
                <Th isNumeric>{mode === "shares" ? "Parts" : "Montant (€)"}</Th>
                <Th isNumeric>Parts</Th>
                <Th isNumeric>Montant (€)</Th>
              </Tr>
            </Thead>

            <Tbody>
              {enrichedAllocations.map((a, i) => (
                <Tr key={`${a.supportId}-${i}`}>
                  <Td>{a.support?.isin ?? `#${a.supportId}`}</Td>
                  <Td>{a.support?.label ?? "-"}</Td>

                  <Td isNumeric>
                    <Box textAlign="right">
                      <Text fontWeight="bold">
                        {a.support?.lastValuationAmount != null
                          ? formatEuro(a.support.lastValuationAmount)
                          : "-"}
                      </Text>
                      <Text fontSize="xs" color="gray.500">
                        {a.support?.lastValuationDate
                          ? dateFrench(new Date(a.support.lastValuationDate))
                          : ""}
                      </Text>
                    </Box>
                  </Td>

                  <Td isNumeric>{formatShares(a.beforeShares)}</Td>
                  <Td isNumeric>{formatEuro(a.beforeAmount)}</Td>

                  <Td isNumeric>
                    <Input
                      type="number"
                      w="90px"
                      textAlign="right"
                      value={
                        mode === "shares" ? (a.shares ?? "") : (a.amount ?? "")
                      }
                      onChange={(e) => {
                        const val = Number(e.target.value) || 0;
                        const updated = [...allocations];

                        if (mode === "shares") {
                          updated[i].shares = val;
                          updated[i].amount = (a.navAtOperation ?? 0) * val;
                          updated[i].percentage = operationAmount
                            ? ((updated[i].amount ?? 0) / operationAmount) * 100
                            : 0;
                        } else {
                          updated[i].amount = val;
                          updated[i].percentage = operationAmount
                            ? (val / operationAmount) * 100
                            : 0;
                        }

                        setAllocations(updated);
                      }}
                    />
                  </Td>

                  <Td isNumeric>
                    <Badge colorScheme={a.belowMin ? "red" : "green"}>
                      {formatShares(a.afterShares)}
                    </Badge>
                  </Td>
                  <Td isNumeric>{formatEuro(a.afterAmount)}</Td>

                  {allowNewSupports && (
                    <Td>
                      <IconButton
                        aria-label="Supprimer"
                        icon={<DeleteIcon />}
                        size="sm"
                        colorScheme="red"
                        onClick={() => handleRemoveSupport(i)}
                      />
                    </Td>
                  )}
                </Tr>
              ))}
            </Tbody>
          </Table>
        </Box>
      )}

      {belowMinExists && (
        <Box mt={3} color="red.600" fontWeight="bold" textAlign="center">
          ⚠️ Un ou plusieurs supports passeraient sous 50 €. Ajustez les
          montants avant de valider.
        </Box>
      )}

      {withdrawalMode === "bySupport" &&
        enrichedAllocations.some((a) => (a.calculatedAmount ?? 0) > 0) && (
          <Box mt={6} height="250px">
            <ResponsiveContainer>
              <PieChart>
                <Pie
                  data={enrichedAllocations}
                  dataKey="calculatedAmount"
                  nameKey={(a) => a.support?.label ?? `#${a.supportId}`}
                  cx="50%"
                  cy="50%"
                  outerRadius={90}
                >
                  {enrichedAllocations.map((a, i) => (
                    <Cell
                      key={`${a.supportId}-${i}`}
                      fill={COLORS[i % COLORS.length]}
                    />
                  ))}
                </Pie>

                <Tooltip
                  formatter={(val: number | undefined) => formatEuro(val ?? 0)}
                  labelFormatter={(label) => `Support : ${label}`}
                />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </Box>
        )}
    </Box>
  );
};

export default OperationSupportsAllocator;
