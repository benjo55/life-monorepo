import EntityAttributesWrapper from "../Commons/EntityAttributesWrapper";
import { useInsurerStore } from "../../storeEntity";
import schemaInsurer from "../../schemas/schemaInsurer";

import Insurer from "../../entities/Insurer";

import { InsurerForm } from "../../datas/dataInsurers";
import {
  generateInsurerFieldsEdit,
  generateInsurerFieldsRead,
} from "./InsurerFieldsUtils";
import { ENDPOINTS, CACHE_KEYS } from "../../services/constants";

const InsurerAttributes = () => (
  <EntityAttributesWrapper<Insurer, InsurerForm>
    cacheKey={CACHE_KEYS.INSURERS}
    endpoint={ENDPOINTS.INSURERS}
    store={useInsurerStore}
    entityName="Insurer"
    schema={schemaInsurer}
    generateFieldsRead={generateInsurerFieldsRead}
    generateFieldsEdit={generateInsurerFieldsEdit}
  />
);

export default InsurerAttributes;
