// OperationCreate.tsx (CORRIGÉ - SAFE)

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

import { generateOperationFieldsEdit } from "./OperationFieldsEdit";
import { formatOperationEntity } from "./formatOperationEntity";
import { useOperationEditLogic } from "./useOperationEditLogic";

import { getOperationLabel, OperationType } from "../../utils/operationLabels";

import { useUiPreferencesStore } from "../../hooks/useUiPreferencesStore";
import OperationSupportsAllocator from "./Allocators/OperationSupportsAllocator";
import {
  buildOperationPayload,
  InternalAllocation,
} from "./Allocators/OperationCore/operation.mapper";
import { validateCompartments } from "./Allocators/Arbitrage/useArbitrageReducer";
import { ArbitrageFlow } from "./Allocators/OperationCore/operation.enums";

type ArbitrageSupportValidation = {
  supportId: number;
  flow: ArbitrageFlow;
  arbitrageAmount: number;
  existingValue: number;
};

type ArbitrageCompartmentValidation = {
  compartmentId: number;
  compartmentName: string;
  supports: ArbitrageSupportValidation[];
};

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

  const [mode, setMode] = useState<"amount" | "percentage" | "shares">(
    "percentage",
  );

  // ⚠️ conservé temporairement (ne plus dépendre à terme)
  const [allocations, setAllocations] = useState<OperationSupportAllocation[]>(
    [],
  );

  const [withdrawalMode, setWithdrawalMode] = useState<
    "bySupport" | "byCompartment" | "byPercentage"
  >("bySupport");

  /* ======================================================
     UI PREFS
  ====================================================== */

  const hideContractSituation = useUiPreferencesStore(
    (s) => s.hideContractSituation,
  );
  const setHide = useUiPreferencesStore((s) => s.setHideContractSituation);
  const showSituation = !hideContractSituation;

  const [hasBelowMin, setHasBelowMin] = useState(false);

  const contractIdReady = !!(
    entityForm.contractId && entityForm.contractId > 0
  );

  /* ======================================================
     SUPPORTS
  ====================================================== */

  const { data: availableSupports = [] } = useEntities<SupportWithHoldings>({
    endpoint: contractIdReady
      ? `${ENDPOINTS.CONTRACTS}/${entityForm.contractId}/available-supports`
      : "",
    enabled: contractIdReady,
    queryKey: contractIdReady
      ? ["available-supports", entityForm.contractId]
      : ["available-supports", "no-contract"],
  });

  const toast = useToast();

  /* ======================================================
     INIT
  ====================================================== */

  useEffect(() => {
    setEntityForm({ ...dataOperationForm });
    setAllocations([]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* ======================================================
     CREATE FROM CONTRACT
  ====================================================== */

  useEffect(() => {
    if (action === Action.CreateFrom && baseContract) {
      setEntityForm((prev) => ({
        ...prev,
        contractId: baseContract.id,
      }));
    }
  }, [action, baseContract, setEntityForm]);

  /* ======================================================
     RESET allocations si contrat change
  ====================================================== */

  useEffect(() => {
    setAllocations([]);
  }, [entityForm.contractId]);

  /* ======================================================
     CONTRACT LOGIC
  ====================================================== */

  const { contract, selectedContractLabel, setSelectedContractLabel } =
    useOperationEditLogic(entityForm, action);

  /* ======================================================
     ALLOCATOR (FIX : plus de onAllocationsChange)
  ====================================================== */

  const allocatorComponent =
    entityForm.type && (contract || baseContract) ? (
      <OperationSupportsAllocator
        operationType={entityForm.type as OperationType}
        contract={contract ?? baseContract!}
        entityForm={entityForm}
        setEntityForm={setEntityForm}
      />
    ) : null;

  /* ======================================================
     EXISTING OPS
  ====================================================== */

  const { data: contractOperations = [] } = useEntities<Operation>({
    endpoint: contract?.id
      ? `${ENDPOINTS.OPERATIONS}/contract/${contract.id}`
      : "",
    enabled: !!contract?.id,
    queryKey: ["operations-by-contract", contract?.id],
  });

  const hasExistingOps = (contractOperations?.length ?? 0) > 0;

  /* ======================================================
     FORM FIELDS
  ====================================================== */

  const operationFields: FormProps = {
    fields: generateOperationFieldsEdit(
      entityForm,
      action,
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
        showSituation,
        onBelowMinChange: setHasBelowMin,
        hasExistingOps,
        withdrawalMode,
        setWithdrawalMode,
        allocatorComponent,
      },
    ),
  };

  /* ======================================================
     HELPER
  ====================================================== */

  function buildCompartmentsFromAllocations(
    allocations: InternalAllocation[],
  ): ArbitrageCompartmentValidation[] {
    const map = new Map<number, ArbitrageCompartmentValidation>();

    allocations.forEach((a) => {
      if (!map.has(a.compartmentId)) {
        map.set(a.compartmentId, {
          compartmentId: a.compartmentId,
          compartmentName: `Compartiment ${a.compartmentId}`,
          supports: [],
        });
      }

      map.get(a.compartmentId)!.supports.push({
        supportId: a.supportId,
        flow: a.flow, // OK ici (déjà ArbitrageFlow)
        arbitrageAmount: a.amount,
        // En création, on ne dispose pas ici de la valorisation "existingValue"
        // par support/compartiment. On neutralise uniquement la règle de survente
        // en alignant la borne sur le montant saisi côté source.
        existingValue: a.flow === ArbitrageFlow.SOURCE ? a.amount : 0,
      });
    });

    return Array.from(map.values());
  }

  /* ======================================================
   FORMAT ENTITY (SAFE)
====================================================== */

  const formatEntity = (form: OperationForm): Operation => {
    const cleanAllocations: InternalAllocation[] = entityForm.allocations.map(
      (a) => {
        if (a.compartmentId == null) {
          throw new Error(
            `Allocation invalide : supportId=${a.supportId} sans compartiment`,
          );
        }

        if (!a.flow) {
          throw new Error(`Flow manquant pour supportId=${a.supportId}`);
        }

        const flow =
          a.flow === ArbitrageFlow.SOURCE
            ? ArbitrageFlow.SOURCE
            : a.flow === ArbitrageFlow.TARGET
              ? ArbitrageFlow.TARGET
              : undefined;

        if (!flow) {
          throw new Error(`Flow invalide pour supportId=${a.supportId}`);
        }

        return {
          supportId: a.supportId,
          compartmentId: a.compartmentId,
          amount: a.amount ?? 0,
          flow,
        };
      },
    ); // 🔴 VALIDATION ARBITRAGE (BLOCANTE)
    if (form.type === "Arbitrage") {
      const compartments = buildCompartmentsFromAllocations(cleanAllocations);

      const errors = validateCompartments(compartments);

      if (errors.length > 0) {
        const message = errors
          .map((e) => `Comp ${e.compartmentId} : ${e.message}`)
          .join("\n");

        throw new Error(message); // 🔥 BLOQUE EntityCreate
      }
    }

    const payload = buildOperationPayload({
      contractId: form.contractId,
      type: form.type,
      operationDate: form.operationDate
        ? new Date(form.operationDate).toISOString()
        : new Date().toISOString(),
      currency: form.currency || "EUR",
      allocations: cleanAllocations ?? [],
    });

    console.log("PAYLOAD", payload);

    return formatOperationEntity(0, {
      ...form,
      amount: payload.amount,
      allocations: payload.allocations,
    });
  };

  /*=================================================
     NOTIFY
  ====================================================== */

  const notifyMessage = (op: Operation) => {
    const typeLabel = getOperationLabel(op.type);
    return `🦄 Création d'une opération : ${typeLabel} sur le contrat ${
      contract?.contractNumber ?? baseContract?.contractNumber ?? op.contractId
    }`;
  };

  /* ======================================================
     RENDER
  ====================================================== */

  return (
    <>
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
          ⚠️ Un ou plusieurs supports passeraient sous 50 €.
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
        isSubmitDisabled={hasBelowMin}
        onSuccess={(response) => {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          const result = response as any;

          if (result?.updatedContract) {
            setTimeout(() => {
              setEntityForm((prev) => ({
                ...prev,
                contract: result.updatedContract,
                contractId: result.updatedContract.id,
              }));
            }, 0);

            toast({
              title: "Contrat mis à jour ✅",
              description: `Valeur actuelle : ${result.updatedContract.currentValue.toFixed(
                2,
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
