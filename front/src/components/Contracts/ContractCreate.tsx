// ContractCreate.tsx
import { useDisclosure } from "@chakra-ui/react";
import React, { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import { ZodType } from "zod";
import { ContractForm, dataContractForm } from "../../datas/dataContracts";
import Contract from "../../entities/Contract";
import Person from "../../entities/Person";
import Product from "../../entities/Product";
import schemaContract from "../../schemas/schemaContract";
import { Action, CACHE_KEYS, ENDPOINTS } from "../../services/constants";
import { useContractStore } from "../../storeEntity";
import EntityCreate from "../Commons/EntityCreate";
import { FormProps } from "../Commons/interfaces";
import { generateContractFieldsEdit } from "./ContractFieldsUtils";
import { formatContractEntity } from "./formatContractEntity";
import { useContractEditLogic } from "./useContractEditLogic";

const ContractCreate: React.FC = () => {
  const store = useContractStore();
  const { entityForm, setEntityForm } = store;

  const location = useLocation();
  const state = (location.state || {}) as {
    action?: Action;
    source?: "person" | "product";
    person?: Person;
    product?: Product;
  };

  const action: Action = state.action || Action.Create;
  const source = state.source || undefined;
  const person = state.person;
  const product = state.product;

  // 🔹 Initialisation de base
  useEffect(() => {
    setEntityForm({ ...dataContractForm });
  }, [setEntityForm]);

  // 🔹 Synchronisation si CreateFrom PERSON
  useEffect(() => {
    if (action === Action.CreateFrom && source === "person" && person) {
      setEntityForm((prev) => ({
        ...prev,
        personId: person.id,
        person,
        postalAddress: person.postalAddress || "",
        taxAddress: person.taxAddress || "",
        productId: 0,
        product: undefined,
      }));
    }
  }, [action, source, person, setEntityForm]);

  // 🔹 Synchronisation si CreateFrom PRODUCT
  useEffect(() => {
    if (action === Action.CreateFrom && source === "product" && product) {
      const nextNumber = `${product.productCode}-${(product.contractCount + 1)
        .toString()
        .padStart(5, "0")}`;

      setEntityForm((prev) => ({
        ...prev,
        productId: product.id,
        product,
        contractLabel: product.productName,
        contractNumber: nextNumber,
      }));
    }
  }, [action, source, product, setEntityForm]);

  // ---------- Logique commune ----------
  const logic = useContractEditLogic(entityForm);
  const { isOpen, onOpen, onClose } = useDisclosure();
  const cancelRef = useRef<HTMLButtonElement>(null);

  // ---------- Champs du formulaire ----------
  const contractFields: FormProps = {
    fields: generateContractFieldsEdit(
      entityForm,
      action,
      // eslint-disable-next-line react-hooks/refs
      {
        selectedProductLabel: logic.selectedProductLabel,
        selectedPersonLabel: logic.selectedPersonLabel,
        balanceDisclosure: { isOpen, onOpen, onClose, cancelRef },
      },
      person,
      product,
      source,
    ),
  };

  // ---------- Soumission ----------
  const formatEntity = (form: ContractForm): Contract =>
    formatContractEntity(0, form); // ✅ plus de supports à la création

  const notifyMessage = (contract: Contract) =>
    `🦄 Création Contrat : ${contract.contractNumber} ${contract.contractLabel}`;

  return (
    <EntityCreate
      action={action}
      fields={contractFields}
      entityName="contrat"
      endpoint={ENDPOINTS.CONTRACTS}
      cacheKey={CACHE_KEYS.CONTRACTS}
      dataForm={dataContractForm}
      store={store}
      formatEntity={formatEntity}
      schema={schemaContract as unknown as ZodType<ContractForm>}
      redirectPath={"/" + ENDPOINTS.CONTRACTS}
      notifyMessage={notifyMessage}
    />
  );
};

export default ContractCreate;
