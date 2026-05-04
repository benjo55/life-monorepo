import { z } from "zod";

const schemaProduct = z.object({
  productCode: z.string().min(4, {
    message: "Le numéro de produit est sur au moins 5 caractères",
  }),
  productName: z
    .string()
    .min(1, {
      message: "Le nom du produit obligatoire",
    })
    .max(50, {
      message: "Le nom du produit doit être inférieur à 50 caractères",
    }),
  createdDate: z.coerce.date(),
  updatedDate: z.coerce.date(),
  insurerId: z.number().min(1, "Un assureur doit être sélectionné"),
});

export default schemaProduct;
