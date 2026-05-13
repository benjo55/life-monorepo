import Role from "../../entities/Role";
import { FormProps } from "../Commons/interfaces";

export const generateRoleFieldsRead = (entity: Role): FormProps["fields"] => [
  {
    id: "roleCode",
    label: "Code Rôle",
    placeholder: "Code Rôle",
    value: entity.roleCode,
  },
  {
    id: "roleName",
    label: "Nom Rôle",
    placeholder: "Nom Rôle",
    value: entity.roleName,
  },
  {
    id: "description",
    label: "Description rôle",
    placeholder: "Description rôle",
    value: entity.description,
  },
  {
    id: "permissions",
    label: "Permissions",
    placeholder: "Permissions du rôle",
    value:
      entity.rolePermissions?.map((p) => p.permissionName).join(", ") ||
      "Aucune permission",
  },
];

export const generateRoleFieldsEdit = (
  entityForm: Record<string, unknown>,
): FormProps["fields"] => [
  {
    id: "roleCode",
    label: "Code Rôle",
    placeholder: "Code Rôle",
    value: entityForm.roleCode,
  },
  {
    id: "roleName",
    label: "Nom Rôle",
    placeholder: "Nom Rôle",
    value: entityForm.roleName,
  },
  {
    id: "description",
    label: "Description rôle",
    placeholder: "Description rôle",
    value: entityForm.description,
  },
];
