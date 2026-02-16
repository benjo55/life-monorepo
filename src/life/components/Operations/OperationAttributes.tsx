// OperationAttributes.tsx
import { Box, HStack, Switch, Text, useToast } from "@chakra-ui/react";
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { OperationForm } from "../../datas/dataOperations";
import Operation from "../../entities/Operation";
import { OperationSupportAllocation } from "../../entities/OperationSupportAllocation";
import SupportWithHoldings from "../../entities/SupportWithHoldings";
import useEntities from "../../hooks/useEntities";
import useEntity from "../../hooks/useEntity";
import schemaOperation from "../../schemas/schemaOperation";
import {
  Action,
  CACHE_KEY_SINGLE,
  CACHE_KEYS,
  ENDPOINTS,
} from "../../services/constants";
import { useOperationStore } from "../../storeEntity";
import EntityAttributesWrapper from "../Commons/EntityAttributesWrapper";
import {
  generateOperationFieldsEdit,
  generateOperationFieldsRead,
} from "./OperationFieldsUtils";
import { formatOperationEntity } from "./formatOperationEntity";
import { useOperationEditLogic } from "./useOperationEditLogic";

const OperationAttributes = () => {
  const { id } = useParams();
  const store = useOperationStore();
  const entityForm = store.entityForm;
  const toast = useToast();
  const [hasBelowMin, setHasBelowMin] = useState(false);

  const operationId = Number(id);
  const {
    data: operation,
    isLoading,
    refetch,
  } = useEntity<Operation>({
    endpoint: ENDPOINTS.OPERATIONS,
    queryKey: CACHE_KEY_SINGLE.OPERATION,
    id: operationId,
    enabled: operationId > 0,
  });

  // Hook pour gérer le libellé du contrat
  const { contract, selectedContractLabel, setSelectedContractLabel } =
    useOperationEditLogic(entityForm);

  // 🔹 States pour allocations
  const [mode, setMode] = useState<"amount" | "percentage" | "shares">(
    "percentage",
  );
  const [allocations, setAllocations] = useState<OperationSupportAllocation[]>(
    [],
  );
  const [showSituation, setShowSituation] = useState(true);
  const [withdrawalMode, setWithdrawalMode] = useState<
    "bySupport" | "byPercentage" | "byCompartment"
  >("bySupport");

  const { data: availableSupports = [] } = useEntities<SupportWithHoldings>({
    endpoint: entityForm.contractId
      ? `${ENDPOINTS.CONTRACTS}/${entityForm.contractId}/available-supports`
      : "",
    enabled: !!entityForm.contractId,
    queryKey: [
      "available-supports",
      entityForm.contractId,
      entityForm.compartmentId ?? undefined,
    ],
    params: { compartmentId: entityForm.compartmentId },
  });

  // 🔄 Quand data change → mise à jour du store + allocations
  useEffect(() => {
    if (!operation) return;

    // Evite d’écraser si déjà même id
    if (store.entity?.id === operation.id) return;

    store.setEntity(operation);

    const form: OperationForm = {
      contractId: operation.contractId,
      compartmentId: operation.compartmentId,
      type: operation.type,
      status: operation.status,
      operationDate: operation.operationDate,
      amount: operation.amount ?? 0,
      currency: operation.currency,
      withdrawalDetail: operation.withdrawalDetail ?? undefined,
      arbitrageDetail: operation.arbitrageDetail ?? undefined,
      advanceDetail: operation.advanceDetail ?? undefined,
      paymentDetail: operation.paymentDetail ?? undefined,
      allocations: operation.allocations ?? [],
      createdDate: operation.createdDate,
      updatedDate: operation.updatedDate,
      locked: operation.locked,
    };

    store.setEntityForm(form);

    setAllocations(
      (operation.allocations ?? []).map((a) => ({
        ...a,
        supportId: a.supportId || a.support?.id || 0,
      })),
    );
  }, [operation]);

  useEffect(() => {
    store.setEntityForm((prev) => {
      if (!prev) return prev;
      if (!prev.paymentDetail) return prev;

      const total = prev.amount ?? 0;
      const current = prev.paymentDetail.amount ?? 0;

      if (total === current) return prev;

      return {
        ...prev,
        paymentDetail: {
          ...prev.paymentDetail,
          amount: total,
        },
      };
    });
  }, [entityForm.amount]);

  // 🔄 Synchroniser allocations locales → entityForm
  useEffect(() => {
    store.setEntityForm((prev) => {
      if (!prev) return prev;

      const nextAllocations = allocations.map((a) => ({
        ...a,
        supportId: a.supportId || a.support?.id || 0,
      }));

      // Comparaison simple longueur pour éviter re-render inutile
      if (
        prev.allocations?.length === nextAllocations.length &&
        JSON.stringify(prev.allocations) === JSON.stringify(nextAllocations)
      ) {
        return prev;
      }

      return {
        ...prev,
        allocations: nextAllocations,
      };
    });
  }, [allocations]);

  // Champs lecture seule
  const generateFieldsReadWrapper = () => {
    return store.entity
      ? generateOperationFieldsRead(
          store.entity as Operation,
          {},
          contract ?? undefined,
          store.entity.compartment,
        )
      : [];
  };

  // Champs édition
  const generateFieldsEditWrapper = (form: OperationForm) =>
    generateOperationFieldsEdit(
      form,
      Action.Update,
      {},
      store.setEntityForm,
      contract ?? undefined,
      selectedContractLabel,
      setSelectedContractLabel,
      {
        mode,
        setMode,
        allocations,
        setAllocations,
        availableSupports,
        showSituation,
        onBelowMinChange: setHasBelowMin,
        withdrawalMode,
        setWithdrawalMode,
      }, // ✅ availableSupports
    );

  // Callback après update réussi
  const handleUpdateSuccess = async () => {
    const { data } = await refetch();
    if (data) {
      store.setEntity(data);
      toast({
        title: "Opération mise à jour !",
        status: "success",
        duration: 3000,
        isClosable: true,
      });
    }
  };

  const customLabel = contract?.contractNumber
    ? `Opération sur ${contract.contractNumber}${
        store.entity.compartment ? " - " + store.entity.compartment.label : ""
      }`
    : "Opération";

  if (isLoading || !store.entity) return <Box>Chargement...</Box>;

  return (
    <>
      <HStack mb={3}>
        <Switch
          isChecked={showSituation}
          onChange={(e) => setShowSituation(e.target.checked)}
        />
        <Text>
          {showSituation
            ? "Masquer la situation du contrat"
            : "Afficher la situation du contrat"}
        </Text>
      </HStack>
      <EntityAttributesWrapper<Operation, OperationForm>
        cacheKey={CACHE_KEYS.OPERATIONS}
        endpoint={ENDPOINTS.OPERATIONS}
        store={useOperationStore}
        entityName="Operation"
        schema={schemaOperation}
        generateFieldsRead={generateFieldsReadWrapper}
        generateFieldsEdit={generateFieldsEditWrapper}
        formatEntity={(form) => formatOperationEntity(store.entity!.id, form)}
        isUpdateDisabled={store.entity.locked || hasBelowMin}
        onUpdateCallback={handleUpdateSuccess}
        customLabel={customLabel}
      />
    </>
  );
};

export default OperationAttributes;
