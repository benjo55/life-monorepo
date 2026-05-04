import { z } from "zod";

const schemaBrand = z.object({
  brandCode: z.string().min(3, {
    message: "Le code de la marque est obligatoire (3 caractères au minimum)",
  }),
  brandName: z
    .string()
    .min(2, { message: "Le nom de la marque est obligatoire" }),
  description: z.string(),
  logoUrl: z.string().url({ message: "L'URL du logo doit être valide" }),
  slogan: z.string(),
  website: z.string().url({ message: "L'URL du site web doit être valide" }),
  contactEmail: z.string().email({ message: "Email non valide" }),
  country: z.string(),
  city: z.string(),
  foundedYear: z.coerce.number().int().min(1800).max(new Date().getFullYear()),
  founder: z.string(),
  industry: z.string(),
  mainColor: z.string(),
  facebookUrl: z.string().url({ message: "L'URL Facebook doit être valide" }),
  instagramUrl: z.string().url({ message: "L'URL Instagram doit être valide" }),
  linkedInUrl: z.string().url({ message: "L'URL LinkedIn doit être valide" }),
  notes: z.string(),
  parentGroup: z.string(),
  isActive: z.boolean(),
  createdDate: z.coerce.date(),
  updatedDate: z.coerce.date(),
});

export default schemaBrand;
