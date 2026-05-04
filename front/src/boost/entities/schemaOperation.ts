import { z } from "zod";
import categories from "./categories";

const schemaOperation = z.object({
  descriptionOperation: z
    .string()
    .min(5, {
      message: "La description doit comporter au moins 5 caractères",
    })
    .max(50, {
      message: "La description doit comporter au maximum 50 caractères",
    }),
  dateOperation: z.coerce
    .date({
      errorMap: (issue, { defaultError }) => ({
        message:
          issue.code === "invalid_date"
            ? "Saisir une date valide"
            : defaultError,
      }),
    })
    .min(new Date("2025-01-01"), {
      message: "La date doit être supérieure au 1er janvier 2025",
    })
    .max(new Date("2025-12-31"), {
      message: "La date doit être inférieure au 31 décembre 2025",
    }),
  montantOperation: z
    .number({ invalid_type_error: "Le montant de l'opération est obligatoire" })
    .min(-1_000_000, {
      message: "Le montant maximum de rachat est de 1 000 000 euros",
    })
    .max(1_000_000, {
      message: "Le montant maximum de versement est de 1 000 000 euros",
    }),
  categorieOperation: z.nativeEnum(categories),
});

export default schemaOperation;
