// hooks/useEntityHistory.ts
import { EntityHistory } from "../entities/EntityHistory";
import { ENDPOINTS } from "../services/constants";
import useEntities from "./useEntities";

export default function useEntityHistory(entityName: string, entityId: number) {
  return useEntities<EntityHistory>({
    endpoint: `${ENDPOINTS.ENTITYHISTORY}?entityName=${entityName}&entityId=${entityId}`,
    queryKey: [ENDPOINTS.ENTITYHISTORY, entityName, entityId],
    enabled: !!entityName && !!entityId,
  });
}
