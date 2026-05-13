import FieldDescription from "../../entities/FieldDescription";
import useEntities from "../../hooks/useEntities";
import { ENDPOINTS } from "../../services/constants";

export function useFieldDescriptionsForEntity(entityName: string) {
  const { data = [] } = useEntities<FieldDescription>({
    endpoint: `${ENDPOINTS.FIELDDESCRIPTIONS}/entity/${entityName}`,
  });
  return Object.fromEntries(data.map((d) => [d.fieldName.toLowerCase(), d.description]));
}
