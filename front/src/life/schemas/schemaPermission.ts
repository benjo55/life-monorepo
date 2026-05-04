import { z } from "zod";

const schemaPermission = z.object({
  permissionCode: z.string().min(3, {
    message: "Le code de la permission est obligatoire, 3 caractères minimum",
  }),
  permissionName: z.string().min(3, {
    message:
      "Le libellé de la permission est obligatoire, 3 caractères minimum",
  }),
  description: z
    .string()
    .min(5, { message: "La description de la permission est obligatoire" }),
  createdDate: z.coerce.date(),
  updatedDate: z.coerce.date(),
});

export default schemaPermission;
