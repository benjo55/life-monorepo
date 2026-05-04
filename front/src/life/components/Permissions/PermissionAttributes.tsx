import EntityAttributesWrapper from "../Commons/EntityAttributesWrapper";
import { usePermissionStore } from "../../storeEntity";
import schemaPermission from "../../schemas/schemaPermission";

import { CACHE_KEYS, ENDPOINTS } from "../../services/constants";
import Permission from "../../entities/Permission";

import { PermissionForm } from "../../datas/dataPermissions";
import {
  generatePermissionFieldsEdit,
  generatePermissionFieldsRead,
} from "./PermissionFieldsUtils";

const PermissionAttributes = () => (
  <EntityAttributesWrapper<Permission, PermissionForm>
    cacheKey={CACHE_KEYS.PERMISSIONS}
    endpoint={ENDPOINTS.PERMISSIONS}
    store={usePermissionStore}
    entityName="Permission"
    schema={schemaPermission}
    generateFieldsRead={generatePermissionFieldsRead}
    generateFieldsEdit={generatePermissionFieldsEdit}
  />
);

export default PermissionAttributes;
