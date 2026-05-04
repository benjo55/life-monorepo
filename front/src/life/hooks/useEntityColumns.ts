import { EXTENDED_ENDPOINTS } from "../services/constants";
import useEntities from "./useEntities";

export function useEntityColumns(tableName: string | undefined) {
  const endpoint = tableName
    ? `${EXTENDED_ENDPOINTS.FIELD_DESCRIPTIONS_ENTITY_COLUMNS}/${tableName}`
    : "";

  const { data: columns = [], isLoading: loading } = useEntities<string>({
    endpoint,
    enabled: !!tableName,
  });

  return { columns, loading };
}
