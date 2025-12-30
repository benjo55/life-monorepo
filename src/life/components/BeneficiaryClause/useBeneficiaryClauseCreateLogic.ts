import { useEffect, useState } from "react";
import { BeneficiaryClausePerson } from "../../entities/BeneficiaryClausePerson";
import { dataBeneficiaryClauseForm } from "../../datas/dataBeneficiaryClauses";
import { useBeneficiaryClauseStore } from "../../storeEntity";

const useBeneficiaryClauseCreateLogic = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [beneficiaries, setBeneficiaries] = useState<BeneficiaryClausePerson[]>(
    []
  );
  const [isTotalValid, setIsTotalValid] = useState(true);

  const store = useBeneficiaryClauseStore();

  // ✅ Initialisation du formulaire
  useEffect(() => {
    if (!store.entityForm.clauseType) {
      store.setEntityForm({ ...dataBeneficiaryClauseForm });
      store.setEntity({ ...dataBeneficiaryClauseForm, beneficiaries: [] });
    }
  }, []);

  // ✅ Validation automatique lors de changements des bénéficiaires
  useEffect(() => {
    if (store.entityForm.clauseType !== "Nominative") {
      setIsTotalValid(true); // ✅ Pas de contrainte
      return;
    }
    const total = beneficiaries.reduce(
      (sum, b) => sum + Number(b.percentage || 0),
      0
    );
    const allRelationsSet = beneficiaries.every((b) => !!b.relationWithClause);

    setIsTotalValid(total === 100 && allRelationsSet);

    store.setEntityForm({
      ...store.entityForm,
      beneficiaries,
    });
  }, [beneficiaries]);

  // ✅ Ajout d’un bénéficiaire
  const handleAddBeneficiary = (newBeneficiary: BeneficiaryClausePerson) => {
    if (
      !newBeneficiary.personId ||
      newBeneficiary.personId === 0 ||
      !newBeneficiary.relationWithClause
    ) {
      console.warn("⚠️ Données incomplètes, ajout refusé.");
      return;
    }
    setBeneficiaries((prev) => {
      if (prev.some((b) => b.personId === newBeneficiary.personId)) {
        console.log("⚠️ Déjà présent, ignoré :", newBeneficiary.personId);
        return prev;
      }
      console.log("✅ Ajouté :", newBeneficiary.personId);
      return [...prev, newBeneficiary];
    });
  };

  // ✅ Retrait d’un bénéficiaire
  const handleRemoveBeneficiary = (index: number) => {
    setBeneficiaries((prev) => {
      const updated = prev.filter((_, i) => i !== index);
      console.log(">>> 🛡️ beneficiaries after remove:", updated);
      return updated;
    });
  };

  return {
    isModalOpen,
    setIsModalOpen,
    beneficiaries,
    setBeneficiaries,
    isTotalValid,
    handleAddBeneficiary,
    handleRemoveBeneficiary,
  };
};

export default useBeneficiaryClauseCreateLogic;
