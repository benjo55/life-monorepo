import { Box, useDisclosure, useToast } from "@chakra-ui/react";
import { useEffect, useMemo, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import { BeneficiaryClauseForm } from "../../datas/dataBeneficiaryClauses";
import BeneficiaryClause from "../../entities/BeneficiaryClause";
import { BeneficiaryClausePerson } from "../../entities/BeneficiaryClausePerson";
import Contract from "../../entities/Contract";
import useEntity from "../../hooks/useEntity";
import { schemaBeneficiaryClause } from "../../schemas/schemaBeneficiaryClause";
import {
  Action,
  CACHE_KEY_SINGLE,
  CACHE_KEYS,
  ENDPOINTS,
} from "../../services/constants";
import { useBeneficiaryClauseStore } from "../../storeEntity";
import EntityAttributesWrapper from "../Commons/EntityAttributesWrapper";
import CreateBeneficiaryModal from "./BeneficiairyClauseCreateModal";
import {
  generateBeneficiaryClauseFieldsEdit,
  generateBeneficiaryClauseFieldsRead,
} from "./BeneficiaryClauseFieldsUtils";
import { formatBeneficiaryClauseEntity } from "./formatBeneficiaryClauseEntity";
import { useBeneficiaryClauseEditLogic } from "./useBeneficiaryClauseEditLogic";

const BeneficiaryClauseAttributes = () => {
  const { id } = useParams();
  console.log("⏩ [ATTRIBUTES] id de la clause :", id);
  const store = useBeneficiaryClauseStore();
  const entityForm = store.entityForm;

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [beneficiaries, setBeneficiaries] = useState<BeneficiaryClausePerson[]>(
    [],
  );
  const [cachedBeneficiaries, setCachedBeneficiaries] = useState<
    BeneficiaryClausePerson[]
  >([]);

  const editLogic = useBeneficiaryClauseEditLogic(store.entityForm);
  const { isOpen, onOpen, onClose } = useDisclosure();
  const cancelRef = useRef<HTMLButtonElement>(null);
  const toast = useToast();

  const {
    data: beneficiaryClause,
    isLoading,
    refetch,
  } = useEntity<BeneficiaryClause>({
    endpoint: ENDPOINTS.BENEFICIARYCLAUSES,
    queryKey: CACHE_KEY_SINGLE.BENEFICIARYCLAUSE,
    id: Number(id),
    enabled: !!id,
  });

  const contractId = beneficiaryClause?.contractId ?? 0;
  const { data: contract } = useEntity<Contract>({
    endpoint: ENDPOINTS.CONTRACTS,
    queryKey: CACHE_KEY_SINGLE.CONTRACT,
    id: contractId,
    enabled: contractId > 0,
  });

  useEffect(() => {
    // 🟢 À chaque MAJ de la clause reçue de l’API
    console.log(
      "🔄 [useEffect] beneficiaryClause after fetch/refetch:",
      beneficiaryClause,
    );
    if (!beneficiaryClause) return;
    const enriched = beneficiaryClause.beneficiaries.map((b) => ({
      ...b,
      clauseId: b.clauseId ?? beneficiaryClause.id,
      createdDate: b.createdDate ?? new Date(),
      updatedDate: new Date(),
      person: b.person, // doit venir du back, complet
    }));
    const fullBeneficiaryClause = {
      ...beneficiaryClause,
      beneficiaries: enriched,
    };

    store.setEntity(fullBeneficiaryClause);
    store.setEntityForm(fullBeneficiaryClause);
    setBeneficiaries(enriched);

    // LOGS utiles pour debug : qui sont les bénéficiaires après update
    console.log(
      "🟩 [useEffect] beneficiaries in store.entity:",
      store.entity?.beneficiaries,
    );
    console.log("🟩 [useEffect] beneficiaries in local state:", enriched);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [beneficiaryClause]);

  useEffect(() => {
    // Changement de type de clause : préserve ou vide selon la logique métier
    const currentType = store.entityForm?.clauseType;
    if (
      currentType === "Nominative" &&
      beneficiaries.length === 0 &&
      cachedBeneficiaries.length > 0
    ) {
      setBeneficiaries(cachedBeneficiaries);
    }
    if (currentType !== "Nominative" && beneficiaries.length > 0) {
      setCachedBeneficiaries(beneficiaries);
      setBeneficiaries([]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [store.entityForm?.clauseType]);

  const isTotalValid = useMemo(() => {
    const total = beneficiaries.reduce(
      (sum, b) => sum + Number(b.percentage || 0),
      0,
    );
    const allRelationsSet = beneficiaries.every((b) => !!b.relationWithClause);
    return total === 100 && allRelationsSet;
  }, [beneficiaries]);

  const updateBeneficiaries = (updated: BeneficiaryClausePerson[]) => {
    const enriched = updated.map((b) => ({
      ...b,
      clauseId: b.clauseId ?? store.entity?.id ?? 0,
      createdDate: b.createdDate ?? new Date(),
      updatedDate: new Date(),
      person: b.person,
    }));
    const full: BeneficiaryClause = {
      ...store.entity!,
      beneficiaries: enriched,
    };
    store.setEntity(full);
    store.setEntityForm(full);
    setBeneficiaries(enriched);
    // LOG édition
    console.log("✏️ [updateBeneficiaries] new local list:", enriched);
  };

  const handleAddBeneficiary = (newB: BeneficiaryClausePerson) => {
    if (!newB.person || !newB.personId) return;
    const exists = beneficiaries.some((b) => b.personId === newB.personId);
    if (exists) return;
    updateBeneficiaries([
      ...beneficiaries,
      {
        ...newB,
        clauseId: store.entity?.id ?? 0,
        createdDate: new Date(),
        updatedDate: new Date(),
        person: newB.person,
      },
    ]);
  };

  const handleRemoveBeneficiary = (index: number) => {
    updateBeneficiaries(beneficiaries.filter((_, i) => i !== index));
  };

  const handleUpdateSuccess = async () => {
    // Appelé APRES l’enregistrement réussi (update back terminé)
    const { data } = await refetch();
    console.log("✅ [handleUpdateSuccess] API data after save", data);
    if (data) {
      const enriched = data.beneficiaries.map((b) => ({
        ...b,
        clauseId: b.clauseId ?? data.id,
        createdDate: b.createdDate ?? new Date(),
        updatedDate: new Date(),
        person: b.person,
      }));
      const updated = { ...data, beneficiaries: enriched };
      store.setEntity(updated);
      store.setEntityForm(updated);
      setBeneficiaries(enriched);

      // On log ce qui sera utilisé pour la fiche lecture seule
      console.log(
        "✅ [handleUpdateSuccess] beneficiaries used in READ:",
        enriched,
      );
    }
    toast({
      title: "Clause enregistrée !",
      status: "success",
      duration: 3000,
      isClosable: true,
    });
  };

  // ICI on passe la version API (toujours) au read-only
  const generateFieldsReadWrapper = () => {
    console.log(
      "👀 [READ] generateFieldsRead with store.entity:",
      store.entity,
    );

    // Pour vérifier les bénéficiaires enrichis dans le store
    if (store.entity?.beneficiaries) {
      console.log(
        "🔍 [READ] bénéficiaires dans store.entity :",
        store.entity.beneficiaries.map((b) => ({
          personId: b.personId,
          nom: b.person?.lastName,
          prénom: b.person?.firstName,
          pourcentage: b.percentage,
        })),
      );
    }

    return store.entity
      ? generateBeneficiaryClauseFieldsRead(store.entity, contract)
      : [];
  };

  // ICI on passe la version locale au form d’édition
  const generateFieldsEditWrapper = (form: BeneficiaryClauseForm) =>
    generateBeneficiaryClauseFieldsEdit(
      { ...form, beneficiaries },
      Action.Update,
      () => setIsModalOpen(true),
      beneficiaries,
      handleRemoveBeneficiary,
      (value) =>
        updateBeneficiaries(
          typeof value === "function" ? value(beneficiaries) : value,
        ),
      {
        selectedContractLabel: editLogic.selectedContractLabel ?? "",
        setSelectedContractLabel: editLogic.setSelectedContractLabel,
        selectedPersonLabel: editLogic.selectedPersonLabel ?? "",
        setSelectedPersonLabel: editLogic.setSelectedPersonLabel,
        balanceDisclosure: { isOpen, onOpen, onClose, cancelRef },
      },
    );

  if (isLoading || !store.entity) return <Box>Chargement...</Box>;

  return (
    <>
      <EntityAttributesWrapper<BeneficiaryClause, BeneficiaryClauseForm>
        cacheKey={CACHE_KEYS.BENEFICIARYCLAUSES}
        endpoint={ENDPOINTS.BENEFICIARYCLAUSES}
        store={useBeneficiaryClauseStore}
        entityName="BeneficiaryClause"
        schema={schemaBeneficiaryClause}
        generateFieldsRead={generateFieldsReadWrapper}
        generateFieldsEdit={generateFieldsEditWrapper}
        customLabel={`Clause ${entityForm?.clauseType ?? ""}`}
        formatEntity={(form) => {
          if (form.clauseType !== "Nominative") {
            setCachedBeneficiaries([]);
          }
          return formatBeneficiaryClauseEntity(
            store.entity.id,
            form,
            form.clauseType === "Nominative" ? beneficiaries : [],
          );
        }}
        isSubmitDisabled={
          store.entityForm.clauseType === "Nominative" && !isTotalValid
        }
        isUpdateDisabled={store.entity.locked}
        onUpdateCallback={handleUpdateSuccess}
      />

      <CreateBeneficiaryModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onBeneficiaryCreated={handleAddBeneficiary}
      />
    </>
  );
};

export default BeneficiaryClauseAttributes;
