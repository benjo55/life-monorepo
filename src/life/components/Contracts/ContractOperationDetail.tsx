// ContractOperationDetail.tsx
import { Spinner } from "@chakra-ui/react";
import { useNavigate, useParams } from "react-router-dom";
import useEntity from "../../hooks/useEntity";
import Operation from "../../entities/Operation";
import { Action, CACHE_KEY_SINGLE, ENDPOINTS } from "../../services/constants";
import GenericForm from "../Commons/Basic/GenericForm";
import { generateOperationFieldsRead } from "../Operations/OperationFieldsUtils";

const ContractOperationDetail = () => {
  const { idOperation } = useParams<{ idOperation: string }>();
  const navigate = useNavigate();

  const {
    data: operation,
    error,
    isLoading,
  } = useEntity<Operation>({
    endpoint: ENDPOINTS.OPERATIONS,
    queryKey: CACHE_KEY_SINGLE.OPERATION,
    id: Number(idOperation) || 0,
    enabled: !!idOperation,
  });

  if (isLoading) return <Spinner />;
  if (!operation || error) return null;

  const fields = generateOperationFieldsRead(
    operation,
    {},
    operation.contract,
    operation.compartment,
    navigate // ✅ injection de la fonction de navigation
  );

  return (
    <GenericForm
      action={Action.View}
      heading={`Opération #${operation.id}`}
      fields={fields}
      handleCancel={() => {}}
      handleChangeRadio={() => {}}
      handleChangeCheck={() => {}}
    />
  );
};

export default ContractOperationDetail;
