import { useEffect, useState } from "react";
import { useOperationStore } from "../../storeEntity";
import { ENDPOINTS, CACHE_KEY_SINGLE, Action } from "../../services/constants";
import useSafeEntity from "../../hooks/useSafeEntity"; // encapsulation de useEntity
import Contract from "../../entities/Contract";
import { OperationForm } from "../../datas/dataOperations";

export const useOperationEditLogic = (
  entityForm?: OperationForm,
  action?: Action,
) => {
  const contractId = entityForm?.contractId ?? 0;
  const { setEntityForm } = useOperationStore();

  const [selectedContractLabel, setSelectedContractLabel] = useState("");

  // ✅ ici, rien n'est déclenché si contractId === 0
  const { data: contract } = useSafeEntity<Contract>(contractId > 0, {
    endpoint: ENDPOINTS.CONTRACTS,
    queryKey: CACHE_KEY_SINGLE.CONTRACT,
    id: contractId,
  });

  useEffect(() => {
    if (!contract) return;

    // ⚡ met à jour le label sélectionné
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSelectedContractLabel(
      `${contract.contractNumber} - ${contract.contractLabel}${
        contract.person
          ? ` (${contract.person.firstName} ${contract.person.lastName})`
          : ""
      }`,
    );

    // ⚡ évite de réécrire en boucle le store si la valeur n’a pas changé
    setEntityForm((prev) => {
      if (prev?.contractId === contract.id) return prev; // pas de mise à jour inutile
      return { ...prev, contractId: contract.id };
    });
  }, [contract, setEntityForm]);

  // 🔹 log propre : uniquement quand `action` change
  useEffect(() => {
    if (action !== undefined) {
      console.debug("Action mise à jour :", action);
    }
  }, [action]);

  return {
    contract,
    selectedContractLabel,
    setSelectedContractLabel,
  };
};
