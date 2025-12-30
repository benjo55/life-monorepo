import { BeneficiaryClauseForm } from "../../datas/dataBeneficiaryClauses";
import BeneficiaryClause from "../../entities/BeneficiaryClause";
import { BeneficiaryClausePerson } from "../../entities/BeneficiaryClausePerson";
import { useBeneficiaryClauseStore } from "../../storeEntity";

export const formatBeneficiaryClauseEntity = (
  id: number,
  form: BeneficiaryClauseForm,
  beneficiaries: BeneficiaryClausePerson[]
): BeneficiaryClause => {
  const now = new Date();
  const store = useBeneficiaryClauseStore.getState();

  const formattedBeneficiaries: BeneficiaryClausePerson[] = beneficiaries.map(
    (b) => {
      return {
        clauseId: b.clauseId ?? id,
        personId: b.personId,
        percentage: Number(b.percentage),
        relationWithClause: b.relationWithClause?.trim() ?? "",
        createdDate: b.createdDate ?? now,
        updatedDate: now,
        person: b.person, // ✅ conserve les noms si présents
      };
    }
  );

  if (form.clauseType !== "Nominative") {
    beneficiaries = []; // ❌ suppression effective
  }

  return {
    id,
    clauseType: form.clauseType,
    contractId: store.entity.contract?.id || form.contractId, // ✅ PATCH ici !
    description: form.description,
    status: form.status,
    locked: form.locked,
    createdDate: form.createdDate ?? now,
    updatedDate: now,
    beneficiaries: formattedBeneficiaries,
  };
};
