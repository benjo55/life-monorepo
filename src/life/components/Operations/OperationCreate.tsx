// OperationCreate.tsx
import { HStack, Switch, Text, useToast } from "@chakra-ui/react";
import React, { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { ZodType } from "zod";
import { OperationForm, dataOperationForm } from "../../datas/dataOperations";
import Contract from "../../entities/Contract";
import Operation from "../../entities/Operation";
import { OperationSupportAllocation } from "../../entities/OperationSupportAllocation";
import SupportWithHoldings from "../../entities/SupportWithHoldings";
import useEntities from "../../hooks/useEntities";
import schemaOperation from "../../schemas/schemaOperation";
import { Action, CACHE_KEYS, ENDPOINTS } from "../../services/constants";
import { useOperationStore } from "../../storeEntity";
import EntityCreate from "../Commons/EntityCreate";
import { FormProps } from "../Commons/interfaces";
import { generateOperationFieldsEdit } from "./OperationFieldsUtils";
import { formatOperationEntity } from "./formatOperationEntity";
import { useOperationEditLogic } from "./useOperationEditLogic";
import { getOperationLabel } from "../../utils/operationLabels";
import { useUiPreferencesStore } from "../../hooks/useUiPreferencesStore";

const OperationCreate: React.FC = () => {
  const store = useOperationStore();
  const { entityForm, setEntityForm } = store;

  const location = useLocation();
  const state = (location.state || {}) as {
    action?: Action;
    contract?: Contract;
  };

  const action: Action = state.action || Action.Create;
  const baseContract = state.contract;

  // 🔹 States pour allocations
  const [mode, setMode] = useState<"amount" | "percentage" | "shares">(
    "percentage"
  );
  const [allocations, setAllocations] = useState<OperationSupportAllocation[]>(
    []
  );
  const [withdrawalMode, setWithdrawalMode] = useState<
    "bySupport" | "byCompartment" | "byPercentage"
  >("bySupport");

  const hideContractSituation = useUiPreferencesStore(
    (s) => s.hideContractSituation
  );
  const setHide = useUiPreferencesStore((s) => s.setHideContractSituation);
  const showSituation = !hideContractSituation;

  const [hasBelowMin, setHasBelowMin] = useState(false);
  const contractIdReady = !!(
    entityForm.contractId && entityForm.contractId > 0
  );

  const { data: availableSupports = [] } = useEntities<SupportWithHoldings>({
    endpoint: contractIdReady
      ? `${ENDPOINTS.CONTRACTS}/${entityForm.contractId}/available-supports`
      : "",
    enabled: contractIdReady,
    queryKey: contractIdReady
      ? [
          "available-supports",
          entityForm.contractId,
          entityForm.compartmentId ?? undefined,
        ]
      : ["available-supports", "no-contract"],
    params: contractIdReady
      ? { compartmentId: entityForm.compartmentId }
      : undefined,
  });

  const toast = useToast();

  // Init form
  useEffect(() => {
    setEntityForm({ ...dataOperationForm });
    setAllocations([]); // reset allocations
  }, [setEntityForm]);

  // Si CreateFrom CONTRACT
  useEffect(() => {
    if (action === Action.CreateFrom && baseContract) {
      setEntityForm((prev) => ({
        ...prev,
        contractId: baseContract.id,
      }));
    }
  }, [action, baseContract, setEntityForm]);

  // Logique enrichie
  const { contract, selectedContractLabel, setSelectedContractLabel } =
    useOperationEditLogic(entityForm, action);

  // 🔹 Récupération des opérations existantes du contrat
  const { data: contractOperations = [] } = useEntities<Operation>({
    endpoint: contract?.id
      ? `${ENDPOINTS.OPERATIONS}/contract/${contract.id}`
      : "",
    enabled: !!contract?.id,
    queryKey: ["operations-by-contract", contract?.id],
  });

  const hasExistingOps = (contractOperations?.length ?? 0) > 0;

  const operationFields: FormProps = {
    fields: generateOperationFieldsEdit(
      entityForm,
      action, // <-- on repasse bien l'action
      {},
      setEntityForm,
      contract ?? baseContract,
      selectedContractLabel,
      setSelectedContractLabel,
      {
        mode,
        setMode,
        allocations,
        setAllocations,
        availableSupports,
        showSituation, // ✅ ici
        onBelowMinChange: setHasBelowMin,
        hasExistingOps,
        withdrawalMode,
        setWithdrawalMode,
      }
    ),
  };

  const formatEntity = (form: OperationForm): Operation =>
    formatOperationEntity(0, { ...form, allocations });

  const notifyMessage = (op: Operation) => {
    const typeLabel = getOperationLabel(op.type);
    return `🦄 Création d'une opération : ${typeLabel} sur le contrat ${
      contract?.contractNumber ?? baseContract?.contractNumber ?? op.contractId
    }`;
  };

  return (
    <>
      {/* ✅ Toggle affichage situation */}
      <HStack mb={3}>
        <Switch
          isChecked={!hideContractSituation}
          onChange={(e) => setHide(!e.target.checked)}
        />
        <Text>
          {showSituation
            ? "Masquer la situation du contrat"
            : "Afficher la situation du contrat"}
        </Text>
      </HStack>
      {hasBelowMin && (
        <Text color="red.600" fontWeight="bold" mb={2}>
          ⚠️ Un ou plusieurs supports passeraient sous 50 €. Ajustez les
          montants avant de valider.
        </Text>
      )}

      <EntityCreate
        action={action}
        fields={operationFields}
        entityName="opération"
        endpoint={ENDPOINTS.OPERATIONS}
        cacheKey={CACHE_KEYS.OPERATIONS}
        dataForm={dataOperationForm}
        store={store}
        formatEntity={formatEntity}
        schema={schemaOperation as unknown as ZodType<OperationForm>}
        redirectPath={"/" + ENDPOINTS.OPERATIONS}
        notifyMessage={notifyMessage}
        isSubmitDisabled={hasBelowMin} // ✅ désactivation si problème
        onSuccess={(response) => {
          const result = response as any;

          if (result && result.updatedContract) {
            // ⚠️ Très important : ne jamais appeler setEntityForm pendant un rendu → setTimeout
            setTimeout(() => {
              setEntityForm((prev) => ({
                ...prev,
                contract: result.updatedContract!,
                contractId: result.updatedContract!.id,
              }));
            }, 0);

            toast({
              title: "Contrat mis à jour ✅",
              description: `Valeur actuelle : ${result.updatedContract.currentValue.toFixed(
                2
              )} €`,
              status: "success",
              duration: 4000,
              isClosable: true,
              position: "top-right",
            });
          }
        }}
      />
    </>
  );
};

export default OperationCreate;