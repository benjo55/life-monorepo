// src/types/field-description.ts
export default interface FieldDescription {
  id: number;
  entityName: string;
  fieldName: string;
  description: string;
  createdDate: Date;
  updatedDate: Date;
  locked: boolean; // Pour le verrouillage
}
