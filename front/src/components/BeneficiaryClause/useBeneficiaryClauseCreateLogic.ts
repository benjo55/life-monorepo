import { useEffect, useMemo, useState } from "react";
import { BeneficiaryClausePerson } from "../../entities/BeneficiaryClausePerson";
import { dataBeneficiaryClauseForm } from "../../datas/dataBeneficiaryClauses";
import { useBeneficiaryClauseStore } from "../../storeEntity";

const useBeneficiaryClauseCreateLogic = () => {
  const store = useBeneficiaryClauseStore();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [beneficiaries, setBeneficiaries] = useState<BeneficiaryClausePerson[]>(
    [],
  );
  const isTotalValid = useMemo(() => {
    if (store.entityForm.clauseType !== "Nominative") {
      return true;
    }

    const total = beneficiaries.reduce(
      (sum, b) => sum + Number(b.percentage || 0),
      0,
    );
    const allRelationsSet = beneficiaries.every((b) => !!b.relationWithClause);
    return total === 100 && allRelationsSet;
  }, [beneficiaries, store.entityForm.clauseType]);

  // ✅ Initialisation du formulaire
  useEffect(() => {
    if (!store.entityForm.clauseType) {
      store.setEntityForm({ ...dataBeneficiaryClauseForm });
      store.setEntity({ ...dataBeneficiaryClauseForm, beneficiaries: [] });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ✅ Validation automatique lors de changements des bénéficiaires
  useEffect(() => {
    // Synchronisation volontaire du store depuis l'état local de l'écran.
    store.setEntityForm({
      ...store.entityForm,
      beneficiaries,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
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
