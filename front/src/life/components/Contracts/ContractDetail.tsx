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
import ContractSituationView from "./ContractSituationView";

import useEntity from "../../hooks/useEntity";
import useEntityAction from "../../hooks/useEntityAction";

import Contract from "../../entities/Contract";
import {
  CACHE_KEY_SINGLE,
  CACHE_KEYS,
  ENDPOINTS,
  baseLife,
} from "../../services/constants";
import { useEffect } from "react";
import { useContractStore } from "../../storeEntity";

const ContractDetail = () => {
  const location = useLocation();
  const { id } = useParams<{ id: string }>();
  const store = useContractStore();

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

  // --- 2) Mutation : Recalcule la valeur ---
  const recalcMutation = useEntityAction<{
    contractId: number;
    currentValue: number;
  }>(baseLife, ENDPOINTS.CONTRACTS, "recalculate-value", [
    CACHE_KEYS.CONTRACTS,
    CACHE_KEY_SINGLE.CONTRACT,
  ]);

  // --- 3) Auto-recalcul au chargement du contrat ---
  // Exécuté UNIQUEMENT quand le contrat est chargé
  useEffect(() => {
    if (!contract?.id) return;

    recalcMutation.mutate(contract.id, {
      onSuccess: () => {
        // Recharge le contrat mis à jour
        refetch();
      },
    });
  }, [contract?.id]); // → déclenchement sûr, sans boucle infinie

  useEffect(() => {
    if (contract) {
      store.setEntity(contract);
      store.setEntityForm(contract as any);
    }
  }, [contract]);

  // --- États loading & error ---
  if (isLoading) {
    return (
      <Center mt={10}>
        <Spinner size="xl" />
      </Center>
    );
  }

  if (error || !contract) {
    return <Center mt={10}>❌ Erreur de chargement du contrat</Center>;
  }

  // --- Rendu principal ---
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

      <Tabs variant="enclosed" colorScheme="blue" isLazy>
        <TabList>
          <Tab>📊 Situation</Tab>
          <Tab>📄 Attributs</Tab>
          <Tab>🔎 Opérations</Tab>
          <Tab>📈 Courbe</Tab>
        </TabList>

        <TabPanels>
          {/* Situation */}
          <TabPanel>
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
          </TabPanel>

          {/* Attributs */}
          <TabPanel>
            <ContractAttributes contract={contract} />
          </TabPanel>

          {/* Opérations */}
          <TabPanel>
            <ContractOperations />
            {isOperationRoute && (
              <Box mt={6}>
                <Heading as="h4" size="sm" mb={2}>
                  📑 Détail de l’opération
                </Heading>
                <Outlet />
              </Box>
            )}
          </TabPanel>

          {/* Courbe */}
          <TabPanel>
            <ContractOperationsChart />
          </TabPanel>
        </TabPanels>
      </Tabs>
    </Box>
  );
};

export default ContractDetail;
