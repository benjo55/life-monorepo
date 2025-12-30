import { z } from "zod";

const schemaFieldDescription = z.object({
  entityName: z.string().min(2, {
    message: "Le nom de l'entité est obligatoire (2 caractères minimum)",
  }),
  fieldName: z.string().min(2, {
    message: "Le nom du champ est obligatoire (2 caractères minimum)",
  }),
  description: z.string().min(1, {
    message: "La description est obligatoire",
  }),
  createdDate: z.coerce.date(),
  updatedDate: z.coerce.date(),
});

export default schemaFieldDescription;
