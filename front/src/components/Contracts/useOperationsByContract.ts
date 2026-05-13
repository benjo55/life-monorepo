// useOperationsByContract.ts
import Operation from "../../entities/Operation";
import useEntities from "../../hooks/useEntities";
import { ENDPOINTS } from "../../services/constants";

export const useOperationsByContract = (contractId: number | undefined) => {
  const isValid = !!contractId && !isNaN(Number(contractId));

  return useEntities<Operation>({
    endpoint: isValid ? `${ENDPOINTS.OPERATIONS}/contract/${contractId}` : "",
    enabled: isValid,
  });
};
