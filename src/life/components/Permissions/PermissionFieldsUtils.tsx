import { PermissionForm } from "../../datas/dataPermissions";
import Permission from "../../entities/Permission";
import { FormProps } from "../Commons/interfaces";

export const generatePermissionFieldsRead = (
  entity: Permission
): FormProps["fields"] => [
  {
    id: "permissionCode",
    label: "Code Permission",
    placeholder: "Code Permission",
    value: entity.permissionCode,
  },
  {
    id: "permissionName",
    label: "Nom Permission",
    placeholder: "Nom Permission",
    value: entity.permissionName,
  },
  {
    id: "description",
    label: "Description permission",
    placeholder: "Description permission",
    value: entity.description,
  },
];

export const generatePermissionFieldsEdit = (
  entityForm: PermissionForm
): FormProps["fields"] => [
  {
    id: "permissionCode",
    label: "Code Permission",
    placeholder: "Code Permission",
    value: entityForm.permissionCode,
  },
  {
    id: "permissionName",
    label: "Nom Permission",
    placeholder: "Nom Permission",
    value: entityForm.permissionName,
  },
  {
    id: "description",
    label: "Description permission",
    placeholder: "Description permission",
    value: entityForm.description,
  },
];
