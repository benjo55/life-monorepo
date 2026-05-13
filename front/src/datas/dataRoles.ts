import { z } from "zod";
import Role from "../entities/Role";
import schemaRole from "../schemas/schemaRole";
export type RoleForm = z.infer<typeof schemaRole>;

export const dateRoles: Role[] = [];

export const dataRoleForm: RoleForm = {
  roleCode: "",
  roleName: "",
  description: "",
  createdDate: new Date(),
  updatedDate: new Date(),
};

export const dataRole: Role = {
  id: 0,
  roleCode: "",
  roleName: "",
  description: "",
  createdDate: new Date(),
  updatedDate: new Date(),
  rolePermissions: [],
  locked: false, // Pour le verrouillage
};
