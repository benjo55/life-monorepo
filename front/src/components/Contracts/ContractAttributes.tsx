import { Box, useDisclosure, useToast } from "@chakra-ui/react";
import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ContractForm } from "../../datas/dataContracts";
import { dataOperationForm } from "../../datas/dataOperations";
import Contract from "../../entities/Contract";
import Person from "../../entities/Person";
import Product from "../../entities/Product";
import useEntity from "../../hooks/useEntity";
import useEntityAction from "../../hooks/useEntityAction";
import schemaContract from "../../schemas/schemaContract";
import {
  Action,
  baseLife,
  CACHE_KEY_SINGLE,
  CACHE_KEYS,
  ENDPOINTS,
} from "../../services/constants";
import { useContractStore, useOperationStore } from "../../storeEntity";
import EntityAttributesWrapper from "../Commons/EntityAttributesWrapper";
import {
  generateContractFieldsEdit,
  generateContractFieldsRead,
} from "./ContractFieldsUtils";
import { formatContractEntity } from "./formatContractEntity";
import { useContractEditLogic } from "./useContractEditLogic";
import { formatEuro } from "../../functions/functions";

interface Props {
  contract?: Contract; // 🆕 si fourni, pas de fetch interne
}

const ContractAttributes: React.FC<Props> = ({ contract: contractProp }) => {
  const { id } = useParams();
  const navigate = useNavigate();
  const store = useContractStore();
  const entityForm = store.entityForm;

  const [, setIsSaving] = useState(false);

  const logic = useContractEditLogic(store.entityForm);
  const { isOpen, onOpen, onClose } = useDisclosure();
  const cancelRef = useRef<HTMLButtonElement>(null);
  const toast = useToast();

  const contractId = Number(id);

  // 🔹 Contrat à afficher = prop si fournie, sinon fetch
  const {
    data: contractFetched,
    isLoading,
    refetch,
  } = useEntity<Contract>({
    endpoint: ENDPOINTS.CONTRACTS,
    queryKey: CACHE_KEY_SINGLE.CONTRACT,
    id: contractId,
    enabled: !contractProp && contractId > 0, // ✅ désactive si prop fournie
  });

  const contract = contractProp ?? contractFetched;

  const personId = contract?.personId ?? 0;
  const { data: person } = useEntity<Person>({
    endpoint: ENDPOINTS.PERSONS,
    queryKey: CACHE_KEY_SINGLE.PERSON,
    id: personId,
    enabled: personId > 0,
  });

  const productId = contract?.productId ?? 0;
  const { data: product } = useEntity<Product>({
    endpoint: ENDPOINTS.PRODUCTS,
    queryKey: CACHE_KEY_SINGLE.PRODUCT,
    id: productId,
    enabled: productId > 0,
  });

  const { setEntityForm: setOperationForm } = useOperationStore();

  const recalcMutation = useEntityAction<{
    contractId: number;
    currentValue: number;
  }>(baseLife, ENDPOINTS.CONTRACTS, "recalculate-value", [
    CACHE_KEYS.CONTRACTS,
    CACHE_KEY_SINGLE.CONTRACT,
  ]);

  const customActions = [
    {
      label: "Créer une opération",
      action: () => {
        if (!store.entity) return;
        setOperationForm({
          ...dataOperationForm,
          contractId: store.entity.id,
          operationDate: new Date(),
          type: "Payment",
          amount: 0,
        });
        navigate("/operations/create", {
          state: {
            action: Action.CreateFrom,
            source: "contract",
            contractId: store.entity.id,
          },
        });
      },
    },
    {
      label: "Recalculer la valeur",
      action: () => {
        if (!store.entity) return;
        recalcMutation.mutate(store.entity.id, {
          onSuccess: (data) => {
            toast({
              title: "Valeur recalculée",
              description: `Nouvelle valeur : ${formatEuro(data.currentValue)}`,
              status: "success",
              duration: 3000,
              isClosable: true,
              position: "top-right",
            });
          },
          onError: (error) => {
            toast({
              title: "Erreur recalcul",
              description: error.message,
              status: "error",
              duration: 4000,
              isClosable: true,
              position: "top-right",
            });
          },
        });
      },
    },
  ];

  useEffect(() => {
    if (!contract) return;

    const fullContract: Contract = {
      ...contract,
      locked: contract.locked ?? false,
    };

    store.setEntity(fullContract);
    store.setEntityForm(fullContract as unknown as ContractForm);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [contract]);

  const handleUpdateSuccess = async () => {
    setIsSaving(true);
    try {
      const { data } = await refetch(); // refetch peut être undefined si prop
      if (data) {
        const updated: Contract = { ...data, locked: data.locked ?? false };
        store.setEntity(updated);
        store.setEntityForm(updated as unknown as ContractForm);
      }
      toast({
        title: "Contrat mis à jour !",
        status: "success",
        duration: 3000,
        isClosable: true,
      });
    } catch (error) {
      let description = "Erreur inconnue";
      if (error instanceof Error) description = error.message;
      else if (typeof error === "string") description = error;

      toast({
        title: "Erreur lors de la mise à jour du contrat",
        description,
        status: "error",
        duration: 4000,
        isClosable: true,
      });
    } finally {
      setIsSaving(false);
    }
  };

  const generateFieldsReadWrapper = () =>
    store.entity
      ? generateContractFieldsRead(
          store.entity as Contract,
          navigate,
          person!,
          product!,
        )
      : [];

  const generateFieldsEditWrapper = (form: ContractForm) =>
    generateContractFieldsEdit(
      form,
      Action.Update,
      {
        selectedProductLabel: logic.selectedProductLabel,
        setSelectedProductLabel: logic.setSelectedProductLabel,
        selectedPersonLabel: logic.selectedPersonLabel,
        setSelectedPersonLabel: logic.setSelectedPersonLabel,
        balanceDisclosure: {
          isOpen,
          onOpen,
          onClose,
          cancelRef,
        },
      },
      person!,
      product!,
    );

  if ((isLoading && !contractProp) || !store.entity) {
    return <Box>Chargement...</Box>;
  }

  return (
    <EntityAttributesWrapper<Contract, ContractForm>
      cacheKey={CACHE_KEYS.CONTRACTS}
      endpoint={ENDPOINTS.CONTRACTS}
      store={useContractStore}
      entityName="Contract"
      schema={schemaContract}
      generateFieldsRead={generateFieldsReadWrapper}
      generateFieldsEdit={generateFieldsEditWrapper}
      customLabel={`Contrat ${entityForm?.contractNumber ?? ""}`}
      formatEntity={(form) => formatContractEntity(store.entity!.id, form)}
      isUpdateDisabled={store.entity.locked}
      onUpdateCallback={handleUpdateSuccess}
      customActions={customActions}
    />
  );
};

export default ContractAttributes;
