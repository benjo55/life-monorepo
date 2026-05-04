import useEntities from "../../hooks/useEntities";
import { ENDPOINTS } from "../../services/constants";
import FieldDescription from "../../entities/FieldDescription";

const useFieldDescriptions = () => {
  return useEntities<FieldDescription>({
    endpoint: ENDPOINTS.FIELDDESCRIPTIONS,
  });
};

export default useFieldDescriptions;
