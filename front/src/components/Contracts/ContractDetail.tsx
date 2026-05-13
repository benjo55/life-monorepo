import {
  Box,
  Center,
  Heading,
  Spinner,
  Tab,
  TabList,
  TabPanel,
  TabPanels,
  Tabs,
  useColorModeValue,
} from "@chakra-ui/react";

import { Outlet, useLocation, useParams } from "react-router-dom";

import ContractAttributes from "./ContractAttributes";
import ContractOperations from "./ContractOperations";
import ContractOperationsChart from "./ContractOperationsChart";
import ContractOperationsSituation from "./ContractOperationsSituation";
import ContractSituationView from "./ContractSituationView/ContractSituationView";
import ContractTaxSimulator from "./ContractTaxSimulator";

import useEntity from "../../hooks/useEntity";
import useEntityAction from "../../hooks/useEntityAction";

import Contract from "../../entities/Contract";
import Product from "../../entities/Product";
import {
  CACHE_KEY_SINGLE,
  CACHE_KEYS,
  ENDPOINTS,
  baseLife,
} from "../../services/constants";
import { useEffect, useState } from "react";
import { useContractStore } from "../../storeEntity";

const ContractDetail = () => {
  const location = useLocation();
  const { id } = useParams<{ id: string }>();
  const store = useContractStore();

  const [tabIndex, setTabIndex] = useState(0); // 🔥 IMPORTANT

  const bgBox = useColorModeValue("card.light", "card.dark");
  const borderBox = useColorModeValue("gray.200", "gray.700");
  const shadowBox = useColorModeValue("xl", "dark-lg");

  const isOperationRoute = location.pathname.includes("/operations/");

  // --- 1) Charger le contrat ---
  const {
    data: contract,
    isLoading,
    error,
    refetch,
  } = useEntity<Contract>({
    endpoint: ENDPOINTS.CONTRACTS,
    id: Number(id),
    queryKey: CACHE_KEY_SINGLE.CONTRACT,
  });

  const { data: product } = useEntity<Product>({
    endpoint: ENDPOINTS.PRODUCTS,
    id: contract?.productId ?? 0,
    queryKey: CACHE_KEY_SINGLE.PRODUCT,
    enabled: !!contract?.productId,
  });

  // --- 2) Mutation : Recalcule la valeur ---
  const recalcMutation = useEntityAction<{
    contractId: number;
    currentValue: number;
  }>(baseLife, ENDPOINTS.CONTRACTS, "recalculate-value", [
    CACHE_KEYS.CONTRACTS,
    CACHE_KEY_SINGLE.CONTRACT,
  ]);

  // --- 3) Auto-recalcul ---
  useEffect(() => {
    if (!contract?.id) return;

    recalcMutation.mutate(contract.id, {
      onSuccess: () => {
        refetch();
      },
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [contract?.id]);

  useEffect(() => {
    if (contract) {
      store.setEntity(contract);
      store.setEntityForm(
        contract as unknown as Parameters<typeof store.setEntityForm>[0],
      );
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [contract]);

  // --- Loading ---
  if (isLoading) {
    return (
      <Center mt={10}>
        <Spinner size="xl" />
      </Center>
    );
  }

  // --- Error ---
  if (error || !contract) {
    return <Center mt={10}>❌ Erreur de chargement du contrat</Center>;
  }

  // --- Rendu ---
  return (
    <Box
      p={4}
      bg={bgBox}
      borderColor={borderBox}
      borderWidth="1px"
      borderRadius="2xl"
      boxShadow={shadowBox}
    >
      <Heading as="h3" size="md" mb={4}>
        📑 Contrat {contract.contractNumber} — {contract.contractLabel}
      </Heading>

      <Tabs
        index={tabIndex}
        onChange={setTabIndex}
        variant="enclosed"
        colorScheme="blue"
      >
        <TabList>
          <Tab>📊 Situation</Tab>
          <Tab>📄 Attributs</Tab>
          <Tab>🔎 Opérations</Tab>
          <Tab>📈 Courbe</Tab>
          <Tab>⚖️ Fiscalité</Tab>
        </TabList>

        <TabPanels>
          {/* Situation */}
          <TabPanel>
            {tabIndex === 0 && (
              <>
                <ContractSituationView contract={contract} />

                <Box mt={6}>
                  <ContractOperationsSituation
                    contractId={contract.id}
                    paidExecuted={contract.paidExecuted ?? 0}
                    paidPending={contract.paidPending ?? 0}
                    withdrawnExecuted={contract.withdrawnExecuted ?? 0}
                    withdrawnPending={contract.withdrawnPending ?? 0}
                    performancePercent={contract.performancePercent ?? 0}
                    netInvested={contract.netInvested ?? 0}
                    initialPremium={contract.initialPremium ?? 0}
                  />
                </Box>
              </>
            )}
          </TabPanel>

          {/* Attributs */}
          <TabPanel>
            {tabIndex === 1 && <ContractAttributes contract={contract} />}
          </TabPanel>

          {/* Opérations */}
          <TabPanel>
            {tabIndex === 2 && (
              <>
                <ContractOperations />

                {isOperationRoute && (
                  <Box mt={6}>
                    <Heading as="h4" size="sm" mb={2}>
                      📑 Détail de l’opération
                    </Heading>
                    <Outlet />
                  </Box>
                )}
              </>
            )}
          </TabPanel>

          {/* Courbe */}
          <TabPanel>{tabIndex === 3 && <ContractOperationsChart />}</TabPanel>

          {/* Fiscalité */}
          <TabPanel>
            {tabIndex === 4 && (
              <ContractTaxSimulator contract={contract} product={product} />
            )}
          </TabPanel>
        </TabPanels>
      </Tabs>
    </Box>
  );
};

export default ContractDetail;
