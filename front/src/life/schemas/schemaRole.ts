import { z } from "zod";

// const permissionSchema = z.object({
//   id: z.number(),
//   permissionCode: z
//     .string()
//     .min(1, { message: "Le code de la permission est requis" }),
//   permissionName: z
//     .string()
//     .min(1, { message: "Le nom de la permission est requis" }),
//   description: z.string().optional(),
//   createdDate: z.coerce.date(),
//   updatedDate: z.coerce.date(),
// });

const schemaRole = z.object({
  roleCode: z.string().min(3, { message: "Le code du rôle est obligatoire" }),
  roleName: z
    .string()
    .min(5, { message: "Le libellé du rôle est obligatoire" }),
  description: z
    .string()
    .min(5, { message: "La description du rôle est obligatoire" }),

  createdDate: z.coerce.date(),
  updatedDate: z.coerce.date(),
});

export default schemaRole;
