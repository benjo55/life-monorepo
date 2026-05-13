import { useDisclosure } from "@chakra-ui/react";
import { useEffect, useRef, useState } from "react";
import { ContractForm } from "../../datas/dataContracts";
import useEntity from "../../hooks/useEntity";
import Person from "../../entities/Person";
import Product from "../../entities/Product";
import { CACHE_KEY_SINGLE, ENDPOINTS, Action } from "../../services/constants";
import { useContractStore } from "../../storeEntity";

export const useContractEditLogic = (
  entityForm?: ContractForm,
  action?: Action,
) => {
  const personId = entityForm?.personId ?? 0;
  const productId = entityForm?.productId ?? 0;
  const isCreation = personId === 0 && productId === 0;

  const { setEntityForm: setContractForm } = useContractStore();

  // Modale équilibrage
  const {
    isOpen: isBalanceOpen,
    onOpen: onBalanceOpen,
    onClose: onBalanceClose,
  } = useDisclosure();
  const cancelRef = useRef<HTMLButtonElement>(null);

  // Labels contrôlés par état
  const [selectedProductLabel, setSelectedProductLabel] = useState("");
  const [selectedPersonLabel, setSelectedPersonLabel] = useState("");
  const [selectedFinancialSupportLabel, setSelectedFinancialSupportLabel] =
    useState("");

  // Fetch des entités liées
  const { data: person } = useEntity<Person>({
    endpoint: ENDPOINTS.PERSONS,
    queryKey: CACHE_KEY_SINGLE.PERSON,
    id: personId,
    enabled: personId > 0,
  });

  const { data: product } = useEntity<Product>({
    endpoint: ENDPOINTS.PRODUCTS,
    queryKey: CACHE_KEY_SINGLE.PRODUCT,
    id: productId,
    enabled: productId > 0,
  });

  // Initialisation du form une seule fois si création "from scratch"
  const initRef = useRef(false);
  useEffect(() => {
    if (isCreation && entityForm && !initRef.current) {
      setContractForm((prev) => prev ?? entityForm);
      initRef.current = true;
    }
  }, [isCreation, entityForm, setContractForm]);

  // 🔹 Synchronisation des adresses : uniquement en création
  useEffect(() => {
    if (!person) return;

    setContractForm((prev) => {
      if (!prev) return prev;

      // ✅ n’écrase les adresses que si création (Create ou CreateFrom)
      if (action === Action.Create || action === Action.CreateFrom) {
        return {
          ...prev,
          postalAddress: prev.postalAddress || person.postalAddress || "",
          taxAddress: prev.taxAddress || person.taxAddress || "",
        };
      }

      return prev; // en MAJ -> garder les adresses du contrat
    });
  }, [person, action, setContractForm]);

  // 🔹 Si les entités sont chargées, initialiser automatiquement les labels
  useEffect(() => {
    if (person) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setSelectedPersonLabel(`${person.firstName} ${person.lastName}`);
    }
  }, [person]);

  useEffect(() => {
    if (product) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setSelectedProductLabel(
        `${product.productCode} - ${product.productName}`,
      );
    }
  }, [product]);

  return {
    // Modale équilibrage
    isBalanceOpen,
    onBalanceOpen,
    onBalanceClose,
    cancelRef,

    // Labels + setters
    selectedProductLabel,
    setSelectedProductLabel,
    selectedPersonLabel,
    setSelectedPersonLabel,
    selectedFinancialSupportLabel,
    setSelectedFinancialSupportLabel,
  };
};
