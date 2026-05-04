import { useLocation } from "react-router-dom";
import { dataRoleForm, RoleForm } from "../../datas/dataRoles";
import Role from "../../entities/Role";
import schemaRole from "../../schemas/schemaRole";
import { Action, CACHE_KEYS, ENDPOINTS } from "../../services/constants";
import { useRoleStore } from "../../storeEntity";
import EntityCreate from "../Commons/EntityCreate";
import { FormProps } from "../Commons/interfaces";
import { generateRoleFieldsEdit } from "./RoleFieldsUtils";

interface RoleCreateProps {}

const RoleCreatePage: React.FC<RoleCreateProps> = () => {
  const store = useRoleStore();
  const { entityForm } = store;
  const location = useLocation();
  const action: Action = location.state?.action || Action.Create;
  // Fonction pour gérer la sélection des permissions

  const roleFields: FormProps = {
    fields: generateRoleFieldsEdit(entityForm),
  };

  const formatEntity = (entityForm: RoleForm): Role => ({
    id: 0,
    ...entityForm,
    rolePermissions: [], // Add default or actual permissions here
    createdDate: new Date(),
    updatedDate: new Date(),
    locked: false,
  });

  const notifyMessage = (role: Role) =>
    `🦄 Création Rôle : ${role.roleCode} ${role.roleName}`;

  return (
    <EntityCreate
      action={action}
      fields={roleFields}
      entityName="role"
      endpoint={ENDPOINTS.ROLES}
      cacheKey={CACHE_KEYS.ROLES}
      dataForm={dataRoleForm}
      store={store}
      formatEntity={formatEntity}
      schema={schemaRole}
      redirectPath={"/" + ENDPOINTS.ROLES}
      notifyMessage={notifyMessage}
    />
  );
};

export default RoleCreatePage;
