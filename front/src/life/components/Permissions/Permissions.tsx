import { PermissionForm } from "../../datas/dataPermissions";
import Permission from "../../entities/Permission";
import usePreservedQueryReset from "../../hooks/usePreservedQueryReset";
import { baseLife, ENDPOINTS, CACHE_KEYS } from "../../services/constants";
import { usePermissionStore } from "../../storeEntity";
import EntityGrid from "../Commons/EntityGrid";

const Permissions = () => {
  usePreservedQueryReset();

  return (
    <EntityGrid<Permission, PermissionForm>
      path={baseLife}
      endpoint={ENDPOINTS.PERMISSIONS}
      cacheKey={CACHE_KEYS.PERMISSIONS}
      entityLabel="permission"
      store={usePermissionStore}
    />
  );
};

export default Permissions;
