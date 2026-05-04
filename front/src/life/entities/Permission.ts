export default interface Permission {
  id: number;
  permissionCode: string;
  permissionName: string;
  description: string;
  createdDate: Date;
  updatedDate: Date;
  locked: boolean; // Pour le verrouillage
}
