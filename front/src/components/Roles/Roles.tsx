import { RoleForm } from "../../datas/dataRoles";
import Role from "../../entities/Role";
import usePreservedQueryReset from "../../hooks/usePreservedQueryReset";
import { baseLife, ENDPOINTS, CACHE_KEYS } from "../../services/constants";
import { useRoleStore } from "../../storeEntity";
import EntityGrid from "../Commons/EntityGrid";

const Roles = () => {
  usePreservedQueryReset();
  return (
    <EntityGrid<Role, RoleForm>
      path={baseLife}
      endpoint={ENDPOINTS.ROLES}
      cacheKey={CACHE_KEYS.ROLES}
      entityLabel="role"
      store={useRoleStore}
    />
  );
};

export default Roles;
