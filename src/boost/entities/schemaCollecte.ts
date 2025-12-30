import { z } from "zod";

const schemaCollecte = z.object({
  descriptionCollecte: z
    .string()
    .min(5, {
      message: "La description doit comporter au moins 5 caractères",
    })
    .max(30, {
      message: "La description doit comporter au maximum 30 caractères",
    }),
  tauxCollecte1: z
    .number({
      invalid_type_error: "Le taux de boost Semextre 1 est obligatoire",
    })
    .min(0, { message: "Le taux doit être positif" }),
  tauxCollecte2: z
    .number({
      invalid_type_error: "Le taux de boost Semextre 2 est obligatoire",
    })
    .min(0, { message: "Le taux doit être positif" }),
  prenomClient: z.string(),
  nomClient: z.string(),
});

export default schemaCollecte;
