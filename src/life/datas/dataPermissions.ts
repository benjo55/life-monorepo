import { z } from "zod";
import Permission from "../entities/Permission";
import schemaPermission from "../schemas/schemaPermission";
export type PermissionForm = z.infer<typeof schemaPermission>;

export const datePermissions: Permission[] = [];

export const dataPermissionForm: PermissionForm = {
  permissionCode: "",
  permissionName: "",
  description: "",
  createdDate: new Date(),
  updatedDate: new Date(),
};

export const dataPermission: Permission = {
  id: 0,
  permissionCode: "",
  permissionName: "",
  description: "",
  createdDate: new Date(),
  updatedDate: new Date(),
  locked: false, // Pour le verrouillage
};
