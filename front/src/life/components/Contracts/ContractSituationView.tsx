// ================================================================
//  ContractSituationView.tsx — VERSION FINALE ET CORRIGÉE
//  ✔ InvestedAmount
//  ✔ CurrentAmount (VL × parts — fourni par le back)
//  ✔ FSA par compartiment
//  ✔ Consolidation correcte
//  ✔ Camembert ok
//  ✔ Modal + création opération
//  ✔ Accordéons complet
// ================================================================

import {
  Accordion,
  AccordionButton,
  AccordionIcon,
  AccordionItem,
  AccordionPanel,
  Badge,
  Box,
  Button,
  Heading,
  HStack,
  Modal,
  ModalBody,
  ModalCloseButton,
  ModalContent,
  ModalFooter,
  ModalHeader,
  ModalOverlay,
  Select,
  Spinner,
  Table,
  Tbody,
  Td,
  Text,
  Th,
  Thead,
  Tooltip as ChakraTooltip,
  Tr,
  useColorModeValue,
  useDisclosure,
  Divider,
} from "@chakra-ui/react";

import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";

import Contract from "../../entities/Contract";
import { useOperationStore } from "../../storeEntity";
import { dataOperationForm } from "../../datas/dataOperations";
import { formatEuro, formatShares } from "../../functions/functions";
import useEntities from "../../hooks/useEntities";
import { ENDPOINTS, Action } from "../../services/constants";
import ContractFinancialStats from "./ContractFinancialStats";
import { dateFrench } from "../../../common/functions/functions";

// ---------------------------------------------------------
// PROPS
// ---------------------------------------------------------
interface Props {
  contract: Contract;
  consolidateBy?: "isin" | "id";
}

// ---------------------------------------------------------
// COMPONENT
// ---------------------------------------------------------
const ContractSituationView: React.FC<Props> = ({
  contract,
  consolidateBy = "isin",
}) => {
  if (!contract) return <Text>Aucun contrat</Text>;

  const [openIndexes, setOpenIndexes] = useState<number[]>([]);
  const [selectedSupport, setSelectedSupport] = useState<any>(null);
  const [selectedCompartment, setSelectedCompartment] = useState<number | null>(
    null,
  );
  const [availableCompartments, setAvailableCompartments] = useState<any[]>([]);

  const { isOpen, onOpen, onClose } = useDisclosure();
  const { setEntityForm: setOperationForm } = useOperationStore();
  const navigate = useNavigate();

  // 🔹 Thème
  const COLORS_LIGHT = ["#4F46E5", "#16A34A", "#F59E0B", "#DC2626", "#0EA5E9"];
  const COLORS_DARK = ["#818CF8", "#4ADE80", "#FACC15", "#F87171", "#38BDF8"];
  const COLORS = useColorModeValue(COLORS_LIGHT, COLORS_DARK);

  const bgBox = useColorModeValue("gray.50", "gray.800");
  const headingColor = useColorModeValue("gray.700", "gray.100");
  const gradientStart = useColorModeValue("white", "gray.700");
  const gradientEnd = useColorModeValue("black", "black");

  // ---------------------------------------------------------
  // 🔹 Charger les holdings (PRU + perf)
  // ---------------------------------------------------------
  const { data: holdingsData = [], isLoading: isHoldingsLoading } =
    useEntities<{
      supportId: number;
      pru: number;
      performancePercent: number;
    }>({
      endpoint: `${ENDPOINTS.CONTRACTS}/${contract.id}/holdings`,
      enabled: !!contract.id,
      queryKey: ["contract-holdings", contract.id],
    });

  const holdings = Object.fromEntries(
    (holdingsData ?? []).map((h) => [
      h.supportId,
      {
        pru: h.pru,
        performancePercent: h.performancePercent,
      },
    ]),
  );

  // ---------------------------------------------------------
  // 🔹 Couleur stable par ISIN
  // ---------------------------------------------------------
  function stringToColor(str: string) {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      hash = str.charCodeAt(i) + ((hash << 5) - hash);
    }
    const hue = Math.abs(hash) % 360;
    const saturation = 55 + (Math.abs(hash) % 30);
    const lightness = 40 + (Math.abs(Math.floor(hash / 7)) % 25);
    return `hsl(${hue}, ${saturation}%, ${lightness}%)`;
  }

  // ---------------------------------------------------------
  // 🔹 Supports à plat (FSA toutes compartments confondues)
  // ---------------------------------------------------------
  const flatSupports = (contract.compartments ?? []).flatMap(
    (c) => c.supports ?? [],
  );

  const colorMap: Record<string, string> = {};
  flatSupports.forEach((s) => {
    const key = s.support?.isin ?? `#${s.supportId}`;
    if (!colorMap[key]) colorMap[key] = stringToColor(key);
  });

  // ---------------------------------------------------------
  // 🔹 Consolidation via FSA
  // ---------------------------------------------------------
  const consolidatedSupports = Object.values(
    flatSupports.reduce(
      (acc, s) => {
        const key =
          consolidateBy === "isin"
            ? (s.support?.isin ?? `#${s.supportId}`)
            : `#${s.supportId}`;

        if (!acc[key]) {
          acc[key] = {
            ...s,
            currentShares: s.currentShares ?? 0,
            currentAmount: s.currentAmount ?? 0,
            investedAmount: s.investedAmount ?? 0,
          };
        } else {
          acc[key].currentShares += s.currentShares ?? 0;
          acc[key].currentAmount += s.currentAmount ?? 0;
          acc[key].investedAmount += s.investedAmount ?? 0;
        }
        return acc;
      },
      {} as Record<string, any>,
    ),
  );

  const totalConsolidatedAmount = consolidatedSupports.reduce(
    (sum, s) => sum + (s.currentAmount ?? 0),
    0,
  );

  // ---------------------------------------------------------
  // 🔹 Tableau supports par compartiment (FSA)
  // ---------------------------------------------------------
  const renderSupportsTable = (supports: typeof flatSupports) => {
    const sorted = [...supports].sort((a, b) =>
      (a.support?.isin ?? "").localeCompare(b.support?.isin ?? ""),
    );

    const isConsolidated = supports === consolidatedSupports;

    const getPartsTotalForSupport = (supportId: number) => {
      return (contract.compartments ?? [])
        .flatMap((c) => c.supports ?? [])
        .filter((x) => x.supportId === supportId)
        .reduce((sum, x) => sum + (x.currentShares ?? 0), 0);
    };

    const totalParts = sorted.reduce(
      (sum, s) => sum + (s.currentShares ?? 0),
      0,
    );

    const totalInvested = sorted.reduce(
      (sum, s) => sum + (s.investedAmount ?? 0),
      0,
    );

    const totalCurrent = sorted.reduce(
      (sum, s) => sum + (s.currentAmount ?? 0),
      0,
    );

    return (
      <Table size="sm" variant="striped" w="100%">
        <Thead>
          <Tr>
            <Th>ISIN</Th>
            <Th>Libellé</Th>
            <Th isNumeric>VL (€)</Th>
            <Th isNumeric>Prix Revient (€)</Th>
            <Th isNumeric>Perf. (%)</Th>
            <Th isNumeric>Parts</Th>
            <Th isNumeric>Investi (€)</Th>
            <Th isNumeric>Valeur latente (€)</Th>
          </Tr>
        </Thead>

        <Tbody>
          {sorted.map((s, idx) => {
            const vl = s.support?.lastValuationAmount ?? 0;
            const dateVL = s.support?.lastValuationDate;
            const pru = holdings[s.supportId]?.pru ?? 0;
            const perf = holdings[s.supportId]?.performancePercent ?? 0;
            const perfColor = perf > 0 ? "green" : perf < 0 ? "red" : "gray";

            const isin = s.support?.isin ?? `#${s.supportId}`;
            const c = colorMap[isin];

            const displayedParts = s.currentShares ?? 0;

            let partsIndicator: React.ReactElement | null = null;

            if (isConsolidated) {
              const totalRealParts = getPartsTotalForSupport(s.supportId);
              const ok = Math.abs(totalRealParts - displayedParts) < 1e-6;

              partsIndicator = (
                <span
                  style={{
                    color: ok ? "green" : "red",
                    marginLeft: "6px",
                    fontSize: "1.1rem",
                  }}
                >
                  ●
                </span>
              );
            }

            return (
              <Tr key={idx}>
                <Td>{isin}</Td>
                <Td>{s.support?.label}</Td>
                <Td isNumeric>
                  <Box textAlign="right">
                    <Text fontWeight="medium">{formatEuro(vl)}</Text>
                    {dateVL && (
                      <Text fontSize="xs" color="gray.500">
                        {dateFrench(dateVL)}
                      </Text>
                    )}
                  </Box>
                </Td>

                <Td isNumeric>{formatEuro(pru)}</Td>

                <Td isNumeric>
                  <Badge colorScheme={perfColor}>{perf.toFixed(2)}%</Badge>
                </Td>

                <Td isNumeric>
                  <HStack justify="flex-end" spacing={1}>
                    <Box
                      px={2}
                      py={1}
                      bg={c}
                      borderRadius="md"
                      color="white"
                      fontWeight="bold"
                    >
                      {formatShares(displayedParts)}
                    </Box>

                    {partsIndicator}
                  </HStack>
                </Td>

                <Td isNumeric>{formatEuro(s.investedAmount ?? 0)}</Td>

                <Td isNumeric>
                  <Box
                    px={2}
                    py={1}
                    bg={c}
                    borderRadius="md"
                    color="white"
                    fontWeight="bold"
                  >
                    {formatEuro(s.currentAmount ?? 0)}
                  </Box>
                </Td>
              </Tr>
            );
          })}

          <Tr fontWeight="bold">
            <Td colSpan={5}>TOTAL</Td>
            <Td isNumeric>{formatShares(totalParts)}</Td>
            <Td isNumeric>{formatEuro(totalInvested)}</Td>
            <Td isNumeric>{formatEuro(totalCurrent)}</Td>
          </Tr>
        </Tbody>
      </Table>
    );
  };

  // ---------------------------------------------------------
  // 🔹 Modal arbitrage
  // ---------------------------------------------------------
  const handlePieClick = (data: any) => {
    const supportId = data.payload.supportId;
    const fsa = flatSupports.find((s) => s.supportId === supportId);
    if (!fsa) return;

    const comps = contract.compartments.filter((c) =>
      (c.supports ?? []).some((x) => x.supportId === supportId),
    );

    if (comps.length <= 1) {
      createOperation(fsa, comps[0]);
    } else {
      setSelectedSupport(fsa);
      setAvailableCompartments(comps);
      setSelectedCompartment(null);
      onOpen();
    }
  };

  const createOperation = (support: any, compartment: any) => {
    setOperationForm({
      ...dataOperationForm,
      contractId: contract.id,
      compartmentId: compartment?.id ?? null,
      type: "Arbitrage",
      operationDate: new Date(),
      amount: 0,
      allocations: [
        {
          supportId: support.supportId,
          amount: 0,
        },
      ],
    });

    navigate("/operations/create", {
      state: {
        action: Action.CreateFrom,
        contractId: contract.id,
        source: "contract",
      },
    });
  };

  // ---------------------------------------------------------
  // 🔹 Accordéons (Global en premier)
  // ---------------------------------------------------------
  const sortedCompartments = [...(contract.compartments ?? [])].sort((a, b) => {
    const aGlobal = a.isDefault || a.label?.toLowerCase() === "global" ? 1 : 0;
    const bGlobal = b.isDefault || b.label?.toLowerCase() === "global" ? 1 : 0;
    return bGlobal - aGlobal;
  });

  const totalContractValue =
    contract.currentValue ??
    sortedCompartments.reduce((sum, c) => sum + (c.currentValue ?? 0), 0);

  const accordionSections = sortedCompartments.map((c) => {
    const value = c.currentValue ?? 0;
    const percent =
      totalContractValue > 0 ? (value / totalContractValue) * 100 : 0;

    const supports = c.supports ?? [];

    const invested = supports.reduce(
      (sum, s) => sum + (s.investedAmount ?? 0),
      0,
    );

    const current = supports.reduce(
      (sum, s) => sum + (s.currentAmount ?? 0),
      0,
    );

    const performance = current - invested;
    const performancePercent =
      invested > 0 ? (performance / invested) * 100 : 0;

    const perfColor =
      performance > 0 ? "green" : performance < 0 ? "red" : "gray";

    const baseTitle =
      c.isDefault || c.label?.toLowerCase() === "global"
        ? "🌐 Compartiment Global"
        : `📂 Compartiment ${c.label}`;

    return {
      title: (
        <HStack justify="space-between" w="100%">
          <Text fontWeight="bold">{baseTitle}</Text>

          <HStack spacing={2}>
            {/* 🔹 POIDS DU COMPARTIMENT (existant) */}
            {value > 0 && (
              <ChakraTooltip
                label="Poids du compartiment dans la valeur totale du contrat"
                placement="top"
                hasArrow
              >
                <Badge colorScheme="purple" variant="subtle">
                  {formatEuro(value)} • {percent.toFixed(1)} %
                </Badge>
              </ChakraTooltip>
            )}

            {/* 🔹 PERFORMANCE DU COMPARTIMENT (nouveau) */}
            {invested > 0 && (
              <ChakraTooltip
                label={`Performance du compartiment : valeur actuelle (${formatEuro(
                  current,
                )}) − montant investi (${formatEuro(invested)})`}
                placement="top"
                hasArrow
              >
                <Badge colorScheme={perfColor} variant="solid">
                  {performance >= 0 ? "+" : ""}
                  {formatEuro(performance)} • {performancePercent.toFixed(1)} %
                </Badge>
              </ChakraTooltip>
            )}
          </HStack>
        </HStack>
      ),
      supports,
    };
  });

  const toggleAll = () => {
    if (openIndexes.length === accordionSections.length) setOpenIndexes([]);
    else setOpenIndexes(accordionSections.map((_, i) => i));
  };

  // ---------------------------------------------------------
  // 🔹 RENDER
  // ---------------------------------------------------------
  return (
    <Box p={4} bg={bgBox} borderRadius="lg" borderWidth="1px">
      <Heading as="h4" size="md" mb={4} color={headingColor}>
        📊 Situation du contrat {contract.contractNumber}
      </Heading>

      <Box bg={bgBox} p={4} borderRadius="xl" borderWidth="1px" mb={6}>
        <ContractFinancialStats
          initialPremium={contract.initialPremium}
          totalPayments={contract.totalPayments}
          paidExecuted={contract.paidExecuted}
          paidPending={contract.paidPending}
          totalWithdrawals={contract.totalWithdrawals}
          withdrawnExecuted={contract.withdrawnExecuted}
          withdrawnPending={contract.withdrawnPending}
          netInvested={contract.netInvested}
          currentValue={contract.currentValue}
          performancePercent={contract.performancePercent}
        />
      </Box>

      {isHoldingsLoading && (
        <HStack mb={2}>
          <Spinner size="sm" />
          <Text>Chargement PRU...</Text>
        </HStack>
      )}

      {/* 🔹 Liste consolidée */}
      <Box mt={4}>
        <Heading as="h5" size="sm" mb={2} color={headingColor}>
          📄 Répartition consolidée sur les supports financiers
        </Heading>

        {renderSupportsTable(consolidatedSupports)}
      </Box>

      <Divider my={8} />

      {openIndexes.length > 0}

      <Box mb={6}>
        <HStack justify="flex-end" mb={2}>
          <Button size="sm" onClick={toggleAll}>
            {openIndexes.length === accordionSections.length
              ? "Tout fermer"
              : "Tout ouvrir"}
          </Button>
        </HStack>

        <Accordion
          allowMultiple
          index={openIndexes}
          onChange={(indexes) =>
            setOpenIndexes(Array.isArray(indexes) ? indexes : [])
          }
        >
          {accordionSections.map((section, i) => (
            <AccordionItem key={i}>
              <AccordionButton>
                <Box flex="1" textAlign="left" fontWeight="bold">
                  {section.title}
                </Box>
                <AccordionIcon />
              </AccordionButton>

              <AccordionPanel>
                {renderSupportsTable(section.supports)}
              </AccordionPanel>
            </AccordionItem>
          ))}
        </Accordion>
      </Box>

      {/* 🔹 Camembert */}
      {consolidatedSupports.length > 0 && (
        <>
          <Heading size="sm" mt={8} mb={4}>
            Camembert
          </Heading>

          <Box display="flex" gap={10}>
            <Box width="600px" height="350px">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <defs>
                    <radialGradient
                      id="pie3DGradient"
                      cx="50%"
                      cy="50%"
                      r="70%"
                    >
                      <stop
                        offset="0%"
                        stopColor={gradientStart}
                        stopOpacity={0.2}
                      />
                      <stop
                        offset="100%"
                        stopColor={gradientEnd}
                        stopOpacity={0.4}
                      />
                    </radialGradient>
                  </defs>

                  <Pie
                    data={consolidatedSupports.map((s) => ({
                      name: s.support?.label,
                      value: s.currentAmount,
                      supportId: s.supportId,
                    }))}
                    dataKey="value"
                    innerRadius={60}
                    outerRadius={130}
                    onClick={handlePieClick}
                    label={({ name, percent }) =>
                      `${name} ${((percent ?? 0) * 100).toFixed(1)}%`
                    }
                  >
                    {consolidatedSupports.map((_, i) => (
                      <Cell
                        key={i}
                        fill={COLORS[i % COLORS.length]}
                        stroke="url(#pie3DGradient)"
                        strokeWidth={1.5}
                      />
                    ))}
                  </Pie>

                  <Tooltip
                    formatter={(v: number | undefined) => formatEuro(v ?? 0)}
                  />
                </PieChart>
              </ResponsiveContainer>
            </Box>

            <Box>
              <Heading size="sm" mb={2}>
                Légende
              </Heading>

              <ul style={{ listStyle: "none", padding: 0 }}>
                {consolidatedSupports.map((s, i) => (
                  <li
                    key={i}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      marginBottom: 6,
                    }}
                  >
                    <span
                      style={{
                        color: COLORS[i % COLORS.length],
                        marginRight: 8,
                        fontSize: "1.2rem",
                      }}
                    >
                      ●
                    </span>
                    <span>
                      {s.support?.label} — {formatEuro(s.currentAmount)} (
                      {(
                        (s.currentAmount / totalConsolidatedAmount) *
                        100
                      ).toFixed(1)}
                      %)
                    </span>
                  </li>
                ))}
              </ul>
            </Box>
          </Box>
        </>
      )}

      {/* 🔹 MODAL */}
      <Modal isOpen={isOpen} onClose={onClose}>
        <ModalOverlay />
        <ModalContent>
          <ModalHeader>Choisir un compartiment</ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            <Select
              placeholder="Sélectionner un compartiment"
              onChange={(e) => setSelectedCompartment(Number(e.target.value))}
            >
              {availableCompartments.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.label}
                </option>
              ))}
            </Select>
          </ModalBody>

          <ModalFooter>
            <Button
              colorScheme="blue"
              isDisabled={!selectedCompartment}
              onClick={() => {
                const comp = availableCompartments.find(
                  (c) => c.id === selectedCompartment,
                );
                if (selectedSupport && comp) {
                  createOperation(selectedSupport, comp);
                  onClose();
                }
              }}
            >
              Créer opération
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </Box>
  );
};

export default ContractSituationView;
