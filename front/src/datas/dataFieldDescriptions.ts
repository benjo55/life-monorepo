import { z } from "zod";
import FieldDescription from "../entities/FieldDescription";
import schemaFieldDescription from "../schemas/schemaFieldDescription";

export type FieldDescriptionForm = z.infer<typeof schemaFieldDescription>;

export const dataFieldDescriptions: FieldDescription[] = []; // Liste des contrats vide

export const dataFieldDescriptionForm: FieldDescriptionForm = {
  entityName: "",
  fieldName: "",
  description: "",
  createdDate: new Date(),
  updatedDate: new Date(),
};

// Contrat initial vide
export const dataFieldDescription: FieldDescription = {
  id: 0,
  entityName: "",
  fieldName: "",
  description: "",
  createdDate: new Date(),
  updatedDate: new Date(),
  locked: false, // Pour le verrouillage
};
