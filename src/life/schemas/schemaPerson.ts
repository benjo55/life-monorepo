import { z } from "zod";
import { parsePhoneNumberFromString } from "libphonenumber-js";

export const roleStatusRules: Record<string, string[]> = {
  Bénéficiaire: ["Actif", "Mineur", "Majeur", "Résident", "Non résident"],
  Client: [
    "Actif",
    "Mineur",
    "Majeur",
    "Sorti",
    "Décédé",
    "Résident",
    "Non résident",
  ],
  Assuré: ["Actif", "Mineur", "Majeur", "Sous tutelle", "Décédé"],
  Souscripteur: ["Actif", "Sorti", "Non défini", "Résident", "Non résident"],
  Tiers: ["Actif", "Sorti", "Non défini"],
  Notaire: ["Actif", "Sorti"],
  Suspect: ["Actif", "Sorti", "Non défini"],
  Prospect: ["Actif", "Sorti", "Non défini"],
  Contractant: ["Actif", "Sorti", "Majeur", "Non défini"],
  Adhérent: ["Actif", "Majeur", "Sorti", "Non défini"],
  Rentier: ["Actif", "Décédé", "Sorti"],
  Payeur: ["Actif", "Majeur", "Sorti", "Résident", "Non résident"],
  "Co-adhérent": ["Actif", "Majeur", "Sorti"],
  "Mandataire Procuration": ["Actif", "Majeur", "Sorti", "Sous tutelle"],
  Tuteur: ["Actif", "Sous tutelle", "Non défini"],
  "Non défini": ["Non défini"],
};

const phoneSchema = z
  .string()
  .min(1, { message: "Le numéro de téléphone est obligatoire." })
  .transform((val) => val.replace(/\s+/g, "")) // 🔥 supprime tous les espaces
  .superRefine((phone, ctx) => {
    try {
      const parsed = parsePhoneNumberFromString(phone);
      if (!parsed || !parsed.isValid()) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Numéro invalide",
        });
      }
    } catch {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Numéro invalide",
      });
    }
  });

const schemaPerson = z
  .object({
    firstName: z
      .string({
        required_error: "Le prénom est obligatoire",
      })
      .min(1, {
        message: "Le prénom est obligatoire (1 caractère au minimum)",
      }), // Validation pour empêcher une chaîne vide
    lastName: z
      .string({
        required_error: "Le nom est obligatoire",
      })
      .min(1, { message: "Le nom est obligatoire (1 caractère au minimum)" }),
    birthCountry: z.string().min(1, "Le pays de naissance est requis"),
    birthDate: z.coerce.date({
      errorMap: (issue, { defaultError }) => ({
        message:
          issue.code === "invalid_date"
            ? "Saisir une date valide"
            : defaultError,
      }),
    }),
    sex: z.string(),
    role: z.string(),
    status: z
      .string({
        required_error: "Le statut de la personne est obligatoire",
      })
      .min(1, { message: "Le statut est obligatoire" }),
    phoneNumber: phoneSchema,
    email1: z.string().min(1, { message: "L'email est obligatoire." }).email({
      message: "L'adresse email est invalide. Veuillez saisir un email valide.",
    }),
    email2: z.string().min(1, { message: "L'email est obligatoire." }).email({
      message: "L'adresse email est invalide. Veuillez saisir un email valide.",
    }),
    birthCity: z
      .string()
      .min(2, { message: "Ville de naissance obligatoire" })
      .transform((val) => val || ""),
    taxAddress: z
      .string()
      .min(2, { message: "Adresse fiscale obligatoire" })
      .transform((val) => val || ""),
    postalAddress: z
      .string()
      .min(2, { message: "Adresse postale obligatoire" })
      .transform((val) => val || ""),
    createdDate: z.coerce.date(),
    updatedDate: z.coerce.date(),
    locked: z.boolean(),
  })
  .superRefine((data, ctx) => {
    if (data.role && roleStatusRules[data.role]) {
      if (!roleStatusRules[data.role].includes(data.status)) {
        ctx.addIssue({
          path: ["status"],
          code: z.ZodIssueCode.custom,
          message:
            "Le statut sélectionné n'est pas valide pour le rôle choisi. Le statut '" +
            data.status +
            "' n'est pas valide pour un " +
            data.role,
        });
      }
    }
  });

export default schemaPerson;
