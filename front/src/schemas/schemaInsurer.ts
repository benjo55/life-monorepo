import { z } from "zod";

const phoneSchema = z
  .string()
  .min(10, { message: "Le numéro est trop court" }) // Assurer une longueur correcte
  .max(15, { message: "Le numéro est trop long" }) // Éviter des numéros trop longs
  .regex(/^\+?[1-9]\d{1,14}$/, { message: "Numéro invalide" }) // Validation du format
  .superRefine((phone, ctx) => {
    if (phone.trim() === "+" || phone.length <= 3) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Le numéro de téléphone est obligatoire.",
      });
    }
  });

const schemaInsuranceCompany = z.object({
  name: z
    .string({
      required_error: "Le nom de la compagnie d'assurance est obligatoire",
    })
    .min(2, {
      message:
        "Le nom de la compagnie d'assurance est obligatoire (2 caractères au minimum)",
    }), // Validation pour empêcher une chaîne vide
  registrationNumber: z.string({
    required_error: "Le numéro d'enregistrement est obligatoire",
  }),
  foundedYear: z
    .number({
      required_error: "L'année de fondation est obligatoire",
    })
    .min(1800, { message: "L'année doit être supérieure à 1800" })
    .max(new Date().getFullYear(), {
      message: "L'année doit être inférieure à l'année actuelle",
    }),
  headQuarters: z.string({ required_error: "Le siège social est obligatoire" }),
  phoneNumber: phoneSchema,
  email: z
    .string({
      required_error: "L'email est obligatoire",
    })
    .email({ message: "L'email n'est pas valide" })
    .min(1, { message: "L'email est obligatoire" }),
  postalAddress: z.string().min(2, { message: "Adresse postale obligatoire" }),
  webSite: z.string().min(2, { message: "Site web obligatoire" }),
  isActive: z.string(),
  createdDate: z.coerce.date(),
  updatedDate: z.coerce.date(),
});

export default schemaInsuranceCompany;
