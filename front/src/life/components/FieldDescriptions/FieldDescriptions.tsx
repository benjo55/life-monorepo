import { FieldDescriptionForm } from "../../datas/dataFieldDescriptions";
import FieldDescription from "../../entities/FieldDescription";
import { baseLife, CACHE_KEYS, ENDPOINTS } from "../../services/constants";
import { useFieldDescriptionStore } from "../../storeEntity";
import EntityGrid from "../Commons/EntityGrid";

const FieldDescriptions = () => {
  return (
    <EntityGrid<FieldDescription, FieldDescriptionForm>
      path={baseLife}
      endpoint={ENDPOINTS.FIELDDESCRIPTIONS}
      cacheKey={CACHE_KEYS.FIELDDESCRIPTIONS}
      entityLabel="description de champ"
      store={useFieldDescriptionStore}
    />
  );
};

export default FieldDescriptions;
