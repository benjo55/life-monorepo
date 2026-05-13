import {
  Badge,
  Box,
  Button,
  Divider,
  Heading,
  HStack,
  Spinner,
  Text,
  useColorModeValue,
  useDisclosure,
} from "@chakra-ui/react";

import { ButtonGroup } from "@chakra-ui/react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";

import Contract from "../../../entities/Contract";
import useEntities from "../../../hooks/useEntities";
import { Action, ENDPOINTS } from "../../../services/constants";
import { useOperationStore } from "../../../storeEntity";

import ContractFinancialStats from "../ContractFinancialStats";
import ContractSituationAccordion from "./ContractSituationAccordion";
import ContractSituationCards from "./ContractSituationCards";
import ContractSupportsTable from "./ContractSupportsTable";
import ContractAllocationChart from "./ContractAllocationChart";
import ContractArbitrageModal from "./ContractArbitrageModal";

import { useContractSituation } from "./hooks/useContractSituation";
import { formatEuro } from "../../../functions/functions";
import Compartment from "../../../entities/Compartment";
import { ContractFinancialSupport } from "../../../entities/ContractFinancialSupport";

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
  type PieClickData = { payload?: { supportId?: number } };

  const [openIndexes, setOpenIndexes] = useState<number[]>([]);
  const [selectedSupport, setSelectedSupport] =
    useState<ContractFinancialSupport | null>(null);
  const [selectedCompartment, setSelectedCompartment] = useState<number | null>(
    null,
  );
  const [availableCompartments, setAvailableCompartments] = useState<
    Compartment[]
  >([]);
  const [viewMode, setViewMode] = useState<"accordion" | "card">("accordion");

  const { isOpen, onOpen, onClose } = useDisclosure();
  const { setEntityForm: setOperationForm } = useOperationStore();
  const navigate = useNavigate();

  // ---------------------------------------------------------
  // 🔹 Thème
  // ---------------------------------------------------------
  const COLORS_LIGHT = ["#4F46E5", "#16A34A", "#F59E0B", "#DC2626", "#0EA5E9"];
  const COLORS_DARK = ["#818CF8", "#4ADE80", "#FACC15", "#F87171", "#38BDF8"];
  const COLORS = useColorModeValue(COLORS_LIGHT, COLORS_DARK);

  const bgBox = useColorModeValue("gray.50", "gray.800");
  const headingColor = useColorModeValue("gray.700", "gray.100");

  // ---------------------------------------------------------
  // 🔹 Holdings
  // ---------------------------------------------------------
  const { data: holdingsData = [], isLoading: isHoldingsLoading } =
    useEntities<{
      supportId: number;
      pru: number;
      performancePercent: number;
    }>({
      endpoint: `${ENDPOINTS.CONTRACTS}/${contract?.id}/holdings`,
      enabled: !!contract?.id,
      queryKey: ["contract-holdings", contract?.id],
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
  // 🔹 LOGIQUE MÉTIER (HOOK)
  // ---------------------------------------------------------
  const {
    flatSupports,
    consolidatedSupports,
    totalConsolidatedAmount,
    colorMap,
  } = useContractSituation(contract, consolidateBy);

  if (!contract) return <Text>Aucun contrat</Text>;

  // ---------------------------------------------------------
  // 🔹 Modal arbitrage
  // ---------------------------------------------------------
  const handlePieClick = (data: PieClickData) => {
    const supportId = data.payload?.supportId;
    if (!supportId) return;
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

  const createOperation = (
    support: ContractFinancialSupport,
    compartment?: Compartment,
  ) => {
    setOperationForm({
      contractId: contract.id,
      type: "Arbitrage",
      operationDate: new Date(),
      amount: 0,
      allocations: [
        {
          supportId: support.supportId,
          compartmentId: compartment?.id ?? 0,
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
  // 🔹 Accordéons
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
            {value > 0 && (
              <Badge colorScheme="purple">
                {formatEuro(value)} • {percent.toFixed(1)} %
              </Badge>
            )}

            {invested > 0 && (
              <Badge colorScheme={perfColor} variant="solid">
                {performance >= 0 ? "+" : ""}
                {formatEuro(performance)} • {performancePercent.toFixed(1)} %
              </Badge>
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

  const handleOperation = (
    type: "versement" | "rachat" | "arbitrage",
    comp: Compartment,
  ) => {
    console.log("Operation:", type, comp);

    // 👉 Exemple simple basé sur ton createOperation existant
    if (type === "arbitrage") {
      // logique existante
      // (tu peux réutiliser createOperation ici)
    }

    if (type === "versement") {
      // futur : navigation vers versement
    }

    if (type === "rachat") {
      // futur : navigation vers rachat
    }
  };

  // ---------------------------------------------------------
  // 🔹 RENDER
  // ---------------------------------------------------------
  return (
    <Box p={4} bg={bgBox} borderRadius="lg" borderWidth="1px" w="100%" minW="0">
      <Heading size="md" mb={4} color={headingColor}>
        📊 Situation du contrat {contract.contractNumber}
      </Heading>

      <ContractFinancialStats {...contract} />

      {isHoldingsLoading && (
        <HStack>
          <Spinner size="sm" />
          <Text>Chargement PRU...</Text>
        </HStack>
      )}

      {/* TABLE */}
      <ContractSupportsTable
        supports={consolidatedSupports}
        contract={contract}
        holdings={holdings}
        colorMap={colorMap}
        consolidatedSupports={consolidatedSupports}
      />

      <Divider my={6} />

      {/* SWITCH */}
      <HStack justify="space-between" mb={6} align="center">
        <Heading size="sm">Vue du contrat</Heading>

        <ButtonGroup size="sm" isAttached variant="outline">
          <Button
            leftIcon={<span>📂</span>}
            colorScheme={viewMode === "accordion" ? "blue" : "gray"}
            variant={viewMode === "accordion" ? "solid" : "outline"}
            onClick={() => setViewMode("accordion")}
          >
            Compartiments
          </Button>

          <Button
            leftIcon={<span>📊</span>}
            colorScheme={viewMode === "card" ? "blue" : "gray"}
            variant={viewMode === "card" ? "solid" : "outline"}
            onClick={() => setViewMode("card")}
          >
            Dashboard
          </Button>
        </ButtonGroup>
      </HStack>

      {viewMode === "accordion" ? (
        <ContractSituationAccordion
          accordionSections={accordionSections}
          openIndexes={openIndexes}
          setOpenIndexes={setOpenIndexes}
          toggleAll={toggleAll}
          renderSupportsTable={(s) => (
            <ContractSupportsTable
              supports={s}
              contract={contract}
              holdings={holdings}
              colorMap={colorMap}
              consolidatedSupports={consolidatedSupports}
            />
          )}
        />
      ) : (
        <ContractSituationCards
          onOperation={handleOperation}
          compartments={contract.compartments ?? []}
          colorMap={colorMap}
        />
      )}

      {/* CHART */}
      <Box w="100%" minW="0" h="300px">
        <ContractAllocationChart
          supports={consolidatedSupports}
          colors={COLORS}
          total={totalConsolidatedAmount}
          onClick={handlePieClick}
        />
      </Box>

      {/* MODAL */}
      <ContractArbitrageModal
        isOpen={isOpen}
        onClose={onClose}
        compartments={availableCompartments}
        selected={selectedCompartment}
        setSelected={setSelectedCompartment}
        onConfirm={() => {
          const comp = availableCompartments.find(
            (c) => c.id === selectedCompartment,
          );
          if (selectedSupport && comp) {
            createOperation(selectedSupport, comp);
            onClose();
          }
        }}
      />
    </Box>
  );
};

export default ContractSituationView;
