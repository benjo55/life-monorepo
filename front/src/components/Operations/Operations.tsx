import { OperationForm } from "../../datas/dataOperations";
import Operation from "../../entities/Operation";
import usePreservedQueryReset from "../../hooks/usePreservedQueryReset";
import { baseLife, ENDPOINTS, CACHE_KEYS } from "../../services/constants";
import { useOperationStore } from "../../storeEntity";
import EntityGrid from "../Commons/EntityGrid";
import { OPERATION_TYPE_LABELS } from "./operationTranslations";

const Operations = () => {
  usePreservedQueryReset();

  return (
    <EntityGrid<Operation, OperationForm>
      path={baseLife}
      endpoint={ENDPOINTS.OPERATIONS}
      cacheKey={CACHE_KEYS.OPERATIONS}
      entityLabel="opération"
      store={useOperationStore}
      canEdit={false}
      canDelete={false}
      customLabel={(op) =>
        `${op.contract?.contractNumber ?? "N/A"} - ${
          OPERATION_TYPE_LABELS[op.type] ?? op.type
        }`
      }
    />
  );
};

export default Operations;
