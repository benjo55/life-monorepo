import { useEffect, useState, useRef } from "react";
import { useDisclosure } from "@chakra-ui/react";
import { useLocation } from "react-router-dom";
import { z } from "zod";
import {
  BeneficiaryClauseForm,
  dataBeneficiaryClauseForm,
} from "../../datas/dataBeneficiaryClauses";
import BeneficiaryClause from "../../entities/BeneficiaryClause";
import { BeneficiaryClausePerson } from "../../entities/BeneficiaryClausePerson";
import { schemaBeneficiaryClause } from "../../schemas/schemaBeneficiaryClause";
import { Action, CACHE_KEYS, ENDPOINTS } from "../../services/constants";
import { useBeneficiaryClauseStore } from "../../storeEntity";
import EntityCreate from "../Commons/EntityCreate";
import { FormProps } from "../Commons/interfaces";
import CreateBeneficiaryModal from "./BeneficiairyClauseCreateModal";
import { generateBeneficiaryClauseFieldsEdit } from "./BeneficiaryClauseFieldsUtils";
import { getContractPersonLabel } from "../Contracts/contractUtils";

const BeneficiaryClauseCreate = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [beneficiaries, setBeneficiaries] = useState<BeneficiaryClausePerson[]>(
    [],
  );
  const [isTotalValid, setIsTotalValid] = useState(true);
  const [selectedPersonLabel, setSelectedPersonLabel] = useState("");
  const [selectedContractLabel, setSelectedContractLabel] = useState("");
  const { isOpen, onOpen, onClose } = useDisclosure();
  const cancelRef = useRef<HTMLButtonElement>(null);

  const store = useBeneficiaryClauseStore();
  const location = useLocation();
  const entityForm = store.entityForm;
  const action: Action = location.state?.action || Action.Create;
  const safeSchema =
    schemaBeneficiaryClause as z.ZodType<BeneficiaryClauseForm>;

  useEffect(() => {
    if (!store.entityForm.clauseType) {
      store.setEntityForm({ ...dataBeneficiaryClauseForm });
      store.setEntity({ ...dataBeneficiaryClauseForm, beneficiaries: [] });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ✅ En création depuis un contrat : forcer contractId et label complet
  useEffect(() => {
    if (action === Action.CreateFrom && store.entity.contract) {
      store.setEntityForm({
        clauseType: "Nominative",
        description: "",
        status: "Active",
        contractId: store.entity.contract.id,
        beneficiaries: [],
        createdDate: new Date(),
        updatedDate: new Date(),
      });

      const labelFromState = location.state?.personLabel?.trim();

      setSelectedContractLabel(
        labelFromState || getContractPersonLabel(store.entity.contract),
      );
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [action, store.entity.contract, location.state?.personLabel]);

  useEffect(() => {
    if (store.entityForm.clauseType !== "Nominative") {
      setIsTotalValid(true);
      return;
    }
    const total = beneficiaries.reduce(
      (sum, b) => sum + Number(b.percentage || 0),
      0,
    );
    const allRelationsSet = beneficiaries.every((b) => !!b.relationWithClause);
    setIsTotalValid(total === 100 && allRelationsSet);
    store.setEntityForm((prev: BeneficiaryClauseForm) => ({
      ...prev,
      beneficiaries,
    }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [beneficiaries]);

  const handleAddBeneficiary = (newBeneficiary: BeneficiaryClausePerson) => {
    setBeneficiaries((prev) => {
      if (!newBeneficiary.personId || newBeneficiary.personId === 0)
        return prev;
      if (prev.some((b) => b.personId === newBeneficiary.personId)) return prev;
      return [...prev, newBeneficiary];
    });
  };

  const handleRemoveBeneficiary = (index: number) => {
    setBeneficiaries((prev) => prev.filter((_, i) => i !== index));
  };

  const beneficiaryClauseFields: FormProps = {
    fields: generateBeneficiaryClauseFieldsEdit(
      entityForm,
      action,
      () => setIsModalOpen(true),
      beneficiaries,
      handleRemoveBeneficiary,
      setBeneficiaries,
      {
        selectedContractLabel,
        setSelectedContractLabel,
        selectedPersonLabel,
        setSelectedPersonLabel,
        balanceDisclosure: { isOpen, onOpen, onClose, cancelRef },
      },
    ),
  };

  const formatEntity = (
    entityForm: BeneficiaryClauseForm,
  ): Omit<BeneficiaryClause, "id"> & { id: number } => {
    const formattedBeneficiaries = beneficiaries.map((b) => ({
      clauseId: 0,
      personId: b.personId,
      relationWithClause: b.relationWithClause,
      percentage: b.percentage,
      createdDate: b.createdDate,
      updatedDate: b.updatedDate,
    }));

    // 🔥 Forcer la valeur réelle du contractId ici
    const finalContractId = store.entity.contract?.id ?? entityForm.contractId;

    return {
      id: 0,
      clauseType: entityForm.clauseType,
      description: entityForm.description,
      status: entityForm.status,
      locked: entityForm.locked ?? false,
      contractId: finalContractId, // ✅ Ne dépend plus de store.entityForm
      beneficiaries: formattedBeneficiaries,
      createdDate: new Date(),
      updatedDate: new Date(),
    };
  };

  const notifyMessage = (clause: BeneficiaryClause) =>
    `🎉 Clause ${clause.clauseType} créée avec succès et ajoutée au contrat (id du contrat : ${clause.contractId}).`;

  return (
    <>
      <EntityCreate
        action={action}
        fields={beneficiaryClauseFields}
        entityName="Clause bénéficiaire"
        endpoint={ENDPOINTS.BENEFICIARYCLAUSES}
        cacheKey={CACHE_KEYS.BENEFICIARYCLAUSES}
        dataForm={dataBeneficiaryClauseForm}
        store={store}
        formatEntity={formatEntity}
        schema={safeSchema}
        redirectPath={"/" + ENDPOINTS.BENEFICIARYCLAUSES}
        notifyMessage={notifyMessage}
        isSubmitDisabled={!isTotalValid}
      />
      <CreateBeneficiaryModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onBeneficiaryCreated={handleAddBeneficiary}
      />
    </>
  );
};

export default BeneficiaryClauseCreate;
