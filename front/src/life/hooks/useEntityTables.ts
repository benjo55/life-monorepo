import { EXTENDED_ENDPOINTS } from "../services/constants";
import useEntities from "./useEntities";

export function useEntityTables() {
  const { data: tables = [], isLoading: loading } = useEntities<string>({
    endpoint: EXTENDED_ENDPOINTS.FIELD_DESCRIPTIONS_ENTITY_TABLES,
  });
  return { tables, loading };
}
