import { Spinner, Text } from "@chakra-ui/react";
import { useEffect } from "react";
import { useParams } from "react-router-dom";
import GenericForm from "../Commons/Basic/GenericForm";
import BeneficiaryClause from "../../entities/BeneficiaryClause";
import Contract from "../../entities/Contract";
import useEntity from "../../hooks/useEntity";
import { Action, CACHE_KEY_SINGLE, ENDPOINTS } from "../../services/constants";
import { useBeneficiaryClauseStore } from "../../storeEntity";
import { generateBeneficiaryClauseFieldsRead } from "../BeneficiaryClause/BeneficiaryClauseFieldsUtils";

const PersonBeneficiaryClausesDetail = () => {
  const { idClause } = useParams();
  const isValidId = idClause !== undefined && !isNaN(Number(idClause));
  const clauseId = isValidId ? Number(idClause) : 0;

  const store = useBeneficiaryClauseStore();

  const {
    data: clause,
    error,
    isLoading,
  } = useEntity<BeneficiaryClause>({
    endpoint: ENDPOINTS.BENEFICIARYCLAUSES,
    queryKey: CACHE_KEY_SINGLE.BENEFICIARYCLAUSE,
    id: clauseId,
    enabled: clauseId > 0,
  });

  useEffect(() => {
    if (clause) {
      store.setEntity(clause);
      store.setEntityForm(clause);
    }
  }, [clause, store]);

  const contractId = clause?.contractId;

  const { data: contract, isLoading: isContractLoading } = useEntity<Contract>({
    endpoint: ENDPOINTS.CONTRACTS,
    queryKey: CACHE_KEY_SINGLE.CONTRACT,
    id: contractId ?? 0,
    enabled: !!contractId,
  });

  if (!isValidId) return <Text>Identifiant de clause invalide</Text>;
  if (isLoading || isContractLoading) return <Spinner />;
  if (!clause || error) return <Text>Clause introuvable</Text>;

  const fields = generateBeneficiaryClauseFieldsRead(clause, contract);

  return (
    <GenericForm
      action={Action.View}
      fields={fields}
      heading={`Clause ${clause.clauseType}`}
      handleCancel={() => {}}
      handleChangeRadio={() => {}}
      handleChangeCheck={() => {}}
    />
  );
};

export default PersonBeneficiaryClausesDetail;
