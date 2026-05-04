export type EntityHistory = {
  id: number;
  entityName: string;
  entityId: number;
  propertyName: string;
  oldValue: string | null;
  newValue: string | null;
  modifiedAt: Date; // Date ISO
  modifiedBy: string;
  createdDate: Date;
  updatedDate: Date;
};
