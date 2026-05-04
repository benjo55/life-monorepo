import { z } from "zod";

// 🔹 Support financier rattaché à un contrat ou compartiment (lecture uniquement)
export const contractFinancialSupportSchema = z.object({
  id: z.number().optional(), // optionnel en création
  contractId: z.number().optional(), // rempli par le back
  compartmentId: z.number().optional(), // rempli par le back ou le formatter
  supportId: z.number({
    required_error: "Un support financier doit être sélectionné",
  }),
  allocationPercentage: z.number().optional(), // plus obligatoire à la création
  support: z.any().optional(), // objet enrichi si déjà chargé
  currentShares: z.number().optional(),
  currentAmount: z.number().optional(),
  createdDate: z.date().optional(),
  updatedDate: z.date().optional(),
});

// 🔹 Compartiment (sans supports en création/màj)
export const compartmentSchema = z.object({
  id: z.number().optional(),
  contractId: z.number().optional(),
  label: z.string().min(1, { message: "Le libellé est obligatoire" }),
  description: z.string().nullable().optional(),
  managementMode: z.string().nullable().optional(),
  notes: z.string().nullable().optional(),
  isDefault: z.boolean().optional(),

  // ✅ supports optionnels désormais
  supports: z.array(contractFinancialSupportSchema).optional(),
});

// 🔹 Contrat
const schemaContract = z
  .object({
    contractNumber: z.string().min(5, {
      message: "Le numéro de contrat est obligatoire (5 caractères au minimum)",
    }),
    contractLabel: z
      .string()
      .min(5, { message: "Le libellé de contrat est obligatoire" }),
    contractType: z.string().min(2, { message: "Type de contrat obligatoire" }),
    status: z.string().min(2, { message: "Statut obligatoire" }),
    dateSign: z.coerce.date(),
    dateEffect: z.coerce.date(),
    dateMaturity: z.coerce.date().nullable().optional(),
    postalAddress: z
      .string()
      .min(5, { message: "Adresse postale obligatoire" }),
    taxAddress: z.string().min(5, { message: "Adresse fiscale obligatoire" }),
    currency: z.string().min(3),

    personId: z.number().min(1, "Une personne doit être sélectionnée"),
    insuredPersonIds: z.array(z.number()).default([]),
    isJointContract: z.boolean().default(false),

    initialPremium: z.number().min(0),
    totalPayments: z.number().min(0),
    currentValue: z.number().min(0),
    redemptionValue: z.number().nullable().optional(),

    paymentMode: z.string(),
    scheduledPayment: z.number().nullable().optional(),

    productId: z.number().min(1, "Un produit doit être sélectionné"),
    beneficiaryClauseId: z.number().optional(),
    managementFeesRate: z.number().nullable().optional(),
    exitFeesRate: z.number().nullable().optional(),

    options: z
      .array(
        z.object({
          id: z.number().optional(),
          contractOptionTypeId: z.number({
            required_error: "Une option de contrat doit être sélectionnée",
          }),
          description: z.string().nullable().optional(),
          isActive: z.boolean().optional().default(true),
          customParameters: z.string().nullable().optional(),
          optionType: z.any().optional(), // objet enrichi pour l’UI, pas validé côté back
        })
      )
      .default([]),

    // ✅ Compartiments sans supports obligatoires
    compartments: z.array(compartmentSchema).default([]),

    // ✅ legacy supprimé en création, mais on garde optionnel en lecture
    supports: z.array(contractFinancialSupportSchema).optional(),

    documents: z
      .array(
        z.object({
          id: z.number().optional(),
          fileName: z.string(),
          fileType: z.string(),
          url: z.string(),
          uploadedAt: z.date(),
        })
      )
      .default([]),

    advisorComment: z.string().nullable().optional(),
    hasAlert: z.boolean().optional(),

    createdDate: z.coerce.date(),
    updatedDate: z.coerce.date(),
    createdByUserId: z.number().nullable().optional(),
    lastModifiedByUserId: z.number().nullable().optional(),
    externalReference: z.string().nullable().optional(),
    locked: z.boolean().default(false),
  })
  .superRefine((_data, _ctx) => {
    // ❌ On ne valide plus la somme des pourcentages (gérée uniquement par les opérations)
  });

export default schemaContract;