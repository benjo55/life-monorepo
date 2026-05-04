import EntityAttributesWrapper from "../Commons/EntityAttributesWrapper";
import { useRoleStore } from "../../storeEntity";
import schemaRole from "../../schemas/schemaRole";

import { CACHE_KEYS, ENDPOINTS } from "../../services/constants";
import Role from "../../entities/Role";

import { RoleForm } from "../../datas/dataRoles";
import {
  generateRoleFieldsEdit,
  generateRoleFieldsRead,
} from "./RoleFieldsUtils";

const RoleAttributes = () => (
  <EntityAttributesWrapper<Role, RoleForm>
    cacheKey={CACHE_KEYS.ROLES}
    endpoint={ENDPOINTS.ROLES}
    store={useRoleStore}
    entityName="Role"
    schema={schemaRole}
    generateFieldsRead={generateRoleFieldsRead}
    generateFieldsEdit={generateRoleFieldsEdit}
  />
);

export default RoleAttributes;
