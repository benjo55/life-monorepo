interface RolePermissions {
  roleId: number;
  permissionId: number;
  permissionCode: string;
  permissionName: string;
}

export default interface Role {
  id: number;
  roleCode: string;
  roleName: string;
  description: string;
  rolePermissions: RolePermissions[];
  createdDate: Date;
  updatedDate: Date;
  locked: boolean; // Pour le verrouillage
}
