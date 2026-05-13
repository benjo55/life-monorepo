import { z } from "zod";
import { ContractFamily } from "../entities/enums/contractFamily";
import {
  MANAGEMENT_FEE_FREQUENCIES,
  MANAGEMENT_FEE_POSTING_MODES,
  MANAGEMENT_FEE_PRORATA_METHODS,
} from "../entities/enums/managementFeePolicy";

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
  contractFamily: z.nativeEnum(ContractFamily).optional(),
  defaultManagementFeeRate: z.number().nullable().optional(),
  defaultManagementFeeFrequency: z
    .enum(MANAGEMENT_FEE_FREQUENCIES)
    .nullable()
    .optional(),
  defaultManagementFeeProrataMethod: z
    .enum(MANAGEMENT_FEE_PRORATA_METHODS)
    .nullable()
    .optional(),
  defaultManagementFeePostingMode: z
    .enum(MANAGEMENT_FEE_POSTING_MODES)
    .nullable()
    .optional(),
  defaultManagementFeeEffectiveDate: z.coerce.date().nullable().optional(),
  defaultManagementFeeEndDate: z.coerce.date().nullable().optional(),
  defaultManagementFeeIsEnabled: z.boolean().nullable().optional(),
});

export default schemaProduct;
