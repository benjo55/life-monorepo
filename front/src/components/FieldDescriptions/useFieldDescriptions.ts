import useInfiniteEntities from "../../hooks/useInfiniteEntities";
import { CACHE_KEYS, ENDPOINTS } from "../../services/constants";
import FieldDescription from "../../entities/FieldDescription";

const useFieldDescriptions = () => {
  return useInfiniteEntities<FieldDescription>({
    cacheKey: CACHE_KEYS.FIELDDESCRIPTIONS,
    endpoint: ENDPOINTS.FIELDDESCRIPTIONS,
  });
};

export default useFieldDescriptions;
