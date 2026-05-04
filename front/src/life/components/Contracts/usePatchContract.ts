import { useToast } from "@chakra-ui/react";
import Contract from "../../entities/Contract";
import useEntityPatch from "../../hooks/useEntityPatch";
import { baseLife, ENDPOINTS, CACHE_KEYS } from "../../services/constants";

const usePatchContract = (contractId: number) => {
  const toast = useToast();

  return useEntityPatch<Contract, number>(
    contractId, // ID du contrat à patcher
    baseLife, // Base API
    ENDPOINTS.CONTRACTS, // Endpoint des contrats
    "beneficiaryClauseId", // Propriété à patcher
    CACHE_KEYS.CONTRACTS, // Cache key à invalider
    () => {
      toast({
        title: "Contrat mis à jour",
        description: "La clause bénéficiaire a bien été liée au contrat.",
        status: "success",
        duration: 3000,
        isClosable: true,
      });
    }
  );
};

export default usePatchContract;
