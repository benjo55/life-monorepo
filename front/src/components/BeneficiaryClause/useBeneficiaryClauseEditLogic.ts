import { useDisclosure } from "@chakra-ui/react";
import { useEffect, useRef, useState } from "react";
import { BeneficiaryClauseForm } from "../../datas/dataBeneficiaryClauses";
import { useRelatedEntities } from "../../hooks/useRelatedEntities";
import { baseLife, ENDPOINTS } from "../../services/constants";
import { useBeneficiaryClauseStore } from "../../storeEntity";

export const useBeneficiaryClauseEditLogic = (
  entityForm: BeneficiaryClauseForm,
) => {
  const isCreation =
    entityForm.contractId === 0 ||
    useBeneficiaryClauseStore.getState().entity.id === 0;

  const { setEntityForm: setBeneficiaryClauseForm } =
    useBeneficiaryClauseStore();

  const {
    isOpen: isBalanceOpen,
    onOpen: onBalanceOpen,
    onClose: onBalanceClose,
  } = useDisclosure();
  const cancelRef = useRef(null);

  const [selectedContractLabel, setSelectedContractLabel] = useState("");
  const [selectedPersonLabel, setSelectedPersonLabel] = useState("");

  const clauseId = useBeneficiaryClauseStore.getState().entity.id;

  const { contract } = useRelatedEntities({
    contract: {
      endpoint: baseLife.baseURL + ENDPOINTS.CONTRACTS,
      queryKey: "CACHE_KEY_SINGLE.CONTRACT",
      id: entityForm.contractId,
    },
  });

  const { person } = useRelatedEntities({
    person: {
      endpoint: baseLife.baseURL + ENDPOINTS.PERSONS,
      queryKey: "CACHE_KEY_SINGLE.PERSON",
      id: contract?.personId,
    },
  });

  useEffect(() => {
    if (entityForm.contractId !== 0 && contract?.id) {
      setSelectedContractLabel(
        `${contract.contractNumber} - ${contract.contractLabel} - Personne assurée : ${person?.firstName} ${person?.lastName}`,
      );
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [contract?.id, person]);

  useEffect(() => {
    if (!isCreation) return;
    setBeneficiaryClauseForm({ ...entityForm });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [entityForm.clauseType]);

  useEffect(() => {
    if (!isCreation) return;
    const current = entityForm.clauseType;
    const explanation =
      current === "Standard"
        ? "Mon conjoint, à défaut mes enfants nés ou à naître, vivants ou représentés, par parts égales, à défaut mes héritiers."
        : "";
    if (!entityForm.description?.trim()) {
      setBeneficiaryClauseForm({ ...entityForm, description: explanation });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [entityForm.clauseType]);

  return {
    isBalanceOpen,
    onBalanceOpen,
    onBalanceClose,
    cancelRef,
    selectedContractLabel,
    setSelectedContractLabel,
    selectedPersonLabel,
    setSelectedPersonLabel,
    clauseId,
  };
};
