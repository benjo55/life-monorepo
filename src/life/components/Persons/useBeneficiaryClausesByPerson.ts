import { BeneficiaryClausePerson } from "../../entities/BeneficiaryClausePerson";
import useEntities from "../../hooks/useEntities";
import { ENDPOINTS } from "../../services/constants";

export const useBeneficiaryClausesByPerson = (personId: number | undefined) => {
  const isValid = !!personId && !isNaN(Number(personId));

  return useEntities<BeneficiaryClausePerson>({
    endpoint: isValid
      ? `${ENDPOINTS.BENEFICIARYCLAUSEPERSONS}/byPerson/${personId}`
      : "",
    enabled: isValid,
  });
};
