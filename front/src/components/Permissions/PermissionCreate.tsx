import EntityCreate from "../Commons/EntityCreate";
import { FormProps } from "../Commons/interfaces";
import {
  dataPermissionForm,
  PermissionForm,
} from "../../datas/dataPermissions";
import Permission from "../../entities/Permission";
import { Action, CACHE_KEYS, ENDPOINTS } from "../../services/constants";
import { usePermissionStore } from "../../storeEntity";
import schemaPermission from "../../schemas/schemaPermission";
import { useLocation } from "react-router-dom";
import { generatePermissionFieldsEdit } from "./PermissionFieldsUtils";

interface PermissionCreateProps {
  initialAction?: Action;
}

const PermissionCreatePage: React.FC<PermissionCreateProps> = () => {
  const store = usePermissionStore();
  const entityForm = store.entityForm;
  const location = useLocation();
  const action: Action = location.state?.action || Action.Create; // ✅ Gère `action` uniquement via `useLocation()`

  const permissionFields: FormProps = {
    fields: generatePermissionFieldsEdit(entityForm),
  };

  const formatEntity = (form: PermissionForm): Permission => ({
    id: 0,
    ...form,
    createdDate: new Date(),
    updatedDate: new Date(),
    locked: false, // Pour le verrouillage
  });

  const notifyMessage = (permission: Permission) =>
    `🦄 Création Permission : ${permission.permissionCode} ${permission.permissionName}`;

  return (
    <EntityCreate
      action={action}
      fields={permissionFields}
      entityName="permission"
      endpoint={ENDPOINTS.PERMISSIONS}
      cacheKey={CACHE_KEYS.PERMISSIONS}
      dataForm={dataPermissionForm}
      store={store}
      formatEntity={formatEntity}
      schema={schemaPermission}
      redirectPath={"/" + ENDPOINTS.PERMISSIONS}
      notifyMessage={notifyMessage}
    />
  );
};

export default PermissionCreatePage;
