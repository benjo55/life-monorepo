import { z } from "zod";

/* -------------------------------------------------------
   PAYMENT
   tous les champs des sous-modes sont regroupés ici
   (mode discrimine le moyen de règlement)
------------------------------------------------------- */

const paymentDetailsTransferSchema = z.object({
  kind: z.literal("payment"),
  mode: z.literal("transfer"),
  sourceOfFunds: z.string().nullable().optional(),
  bankReference: z.string().nullable().optional(),
  frequency: z.string().nullable().optional(),
  startDate: z.coerce.date().nullable().optional(),
});

const paymentDetailsCheckSchema = z.object({
  kind: z.literal("payment"),
  mode: z.literal("check"),
  checkNumber: z.string().nullable().optional(),
  issuerName: z.string().nullable().optional(),
  depositDate: z.coerce.date().nullable().optional(),
});

const paymentDetailsSepaSchema = z.object({
  kind: z.literal("payment"),
  mode: z.literal("sepa"),
  mandateId: z.string().nullable().optional(),
  ibanMasked: z.string().nullable().optional(),
  creditorId: z.string().nullable().optional(),
  sequenceType: z.enum(["OOFF", "FRST", "RCUR", "FNAL"]).optional(),
  frequency: z.string().nullable().optional(),
  startDate: z.coerce.date().nullable().optional(),
});

// discriminatedUnion sur "mode" pour un parsing fiable
const paymentDetailsSchema = z.discriminatedUnion("mode", [
  paymentDetailsTransferSchema,
  paymentDetailsCheckSchema,
  paymentDetailsSepaSchema,
]);

/* -------------------------------------------------------
   WITHDRAWAL
   mode discrimine ponctuel vs programmé
------------------------------------------------------- */

const withdrawalOneShotSchema = z.object({
  kind: z.literal("withdrawal"),
  mode: z.literal("oneShot"),
  grossAmount: z.number().min(0).optional(),
  taxOption: z.enum(["PFU", "IR"]).optional(),
  reason: z.string().nullable().optional(),
  allocationMode: z
    .enum(["bySupport", "byCompartment", "byPercentage"])
    .optional(),
});

const withdrawalScheduledSchema = z.object({
  kind: z.literal("withdrawal"),
  mode: z.literal("scheduled"),
  grossAmount: z.number().min(0),
  frequency: z.enum(["monthly", "quarterly", "yearly"]),
  startDate: z.coerce.date(),
  endDate: z.coerce.date().nullable().optional(),
  revaluationRate: z.number().optional(),
  taxOption: z.enum(["PFU", "IR"]).optional(),
  allocationMode: z
    .enum(["bySupport", "byCompartment", "byPercentage"])
    .optional(),
});

// discriminatedUnion sur "mode" pour un parsing fiable
const withdrawalDetailsSchema = z.discriminatedUnion("mode", [
  withdrawalOneShotSchema,
  withdrawalScheduledSchema,
]);

/* -------------------------------------------------------
   ARBITRAGE
   paramètres métier uniquement (montants dans allocations)
------------------------------------------------------- */

const arbitrageDetailsSchema = z.object({
  kind: z.literal("arbitrage"),
  mode: z.enum(["manual", "auto"]).optional(),
  motive: z.string().nullable().optional(),
  rebalancePolicy: z.enum(["none", "equalizeTargets"]).optional(),
});

/* -------------------------------------------------------
   UNION CENTRALE
   Schémas aplatis par kind — tous les champs de chaque mode
   sont fusionnés et rendus optionnels pour la validation
   formulaire. La discrimination fine (mode) est gérée par
   les types TypeScript et la logique UI.
------------------------------------------------------- */

const paymentFlatSchema = z.object({
  kind: z.literal("payment"),
  mode: z.enum(["transfer", "check", "sepa"]).default("transfer"),
  // transfer
  sourceOfFunds: z.string().nullable().optional(),
  bankReference: z.string().nullable().optional(),
  // check
  checkNumber: z.string().nullable().optional(),
  issuerName: z.string().nullable().optional(),
  depositDate: z.coerce.date().nullable().optional(),
  // sepa
  mandateId: z.string().nullable().optional(),
  ibanMasked: z.string().nullable().optional(),
  creditorId: z.string().nullable().optional(),
  sequenceType: z.enum(["OOFF", "FRST", "RCUR", "FNAL"]).nullable().optional(),
  // transfer + sepa
  frequency: z.string().nullable().optional(),
  startDate: z.coerce.date().nullable().optional(),
});

const withdrawalFlatSchema = z.object({
  kind: z.literal("withdrawal"),
  mode: z.enum(["oneShot", "scheduled"]).default("oneShot"),
  grossAmount: z.number().min(0).optional(),
  taxOption: z.enum(["PFU", "IR"]).optional(),
  reason: z.string().nullable().optional(),
  allocationMode: z
    .enum(["bySupport", "byCompartment", "byPercentage"])
    .optional(),
  // scheduled only
  frequency: z.enum(["monthly", "quarterly", "yearly"]).optional(),
  startDate: z.coerce.date().optional(),
  endDate: z.coerce.date().nullable().optional(),
  revaluationRate: z.number().optional(),
});

export const operationDetailsSchema = z
  .discriminatedUnion("kind", [
    paymentFlatSchema,
    withdrawalFlatSchema,
    arbitrageDetailsSchema,
  ])
  .nullable()
  .optional()
  .transform((v) => v ?? null);

// exports des sous-schémas granulaires (pour tests ou réutilisation)
export { paymentDetailsSchema, withdrawalDetailsSchema };

// 🔹 Allocation sur supports pour une opération
export const operationSupportAllocationSchema = z.object({
  id: z.number().optional(),
  operationId: z.number().optional(),
  supportId: z.number({
    required_error: "Un support financier doit être sélectionné",
  }),
  compartmentId: z.number({
    required_error: "Le compartiment est obligatoire",
  }),
  amount: z
    .preprocess(
      (val) => (val === "" ? undefined : Number(val)),
      z.number().min(0).optional(),
    )
    .nullable()
    .optional(),
  percentage: z
    .preprocess(
      (val) => (val === "" ? undefined : Number(val)),
      z.number().min(0).max(100).optional(),
    )
    .nullable()
    .optional(),

  flow: z.enum(["SOURCE", "TARGET"]).optional(),

  // 🆕 Champs pour la VL mémorisée
  navAtOperation: z
    .preprocess(
      (val) => (val === "" ? undefined : Number(val)),
      z.number().optional(),
    )
    .nullable()
    .optional(),
  navDateAtOperation: z
    .preprocess(
      (val) => (val ? new Date(val as string) : undefined),
      z.date().optional(),
    )
    .nullable()
    .optional(),

  support: z.any().optional(), // objet enrichi pour l’UI
});

// 🔹 Opération
const schemaOperation = z
  .object({
    contractId: z
      .number({ required_error: "Un contrat doit être sélectionné" })
      .min(1),

    type: z.string({ required_error: "Le type d'opération est obligatoire" }),
    status: z.string().min(2, "Statut obligatoire"),

    operationDate: z.coerce.date(),
    amount: z.number().nullable().optional(),
    currency: z.string().min(3, "La devise est obligatoire"),
    details: operationDetailsSchema.default(null),

    allocations: z.array(operationSupportAllocationSchema).default([]),

    createdDate: z.coerce.date().nullable().optional(),
    updatedDate: z.coerce.date().nullable().optional(),
    locked: z.boolean().default(false),
  })
  .superRefine((data, ctx) => {
    // 🔹 Validation des allocations
    if (data.allocations && data.allocations.length > 0) {
      const hasPct = data.allocations.every((a) => a.percentage !== undefined);
      const hasAmount = data.allocations.every((a) => a.amount !== undefined);

      if (hasPct) {
        const totalPct = data.allocations.reduce(
          (s, a) => s + (a.percentage ?? 0),
          0,
        );
        if (totalPct !== 100) {
          ctx.addIssue({
            path: ["allocations"],
            code: z.ZodIssueCode.custom,
            message: `La somme des pourcentages doit faire 100 %, actuellement ${totalPct} %`,
          });
        }
      } else if (hasAmount) {
        const totalAmount = data.allocations.reduce(
          (s, a) => s + (a.amount ?? 0),
          0,
        );
        if (data.amount !== null && totalAmount !== data.amount) {
          ctx.addIssue({
            path: ["allocations"],
            code: z.ZodIssueCode.custom,
            message: `La somme des montants (${totalAmount}) doit être égale au montant de l’opération (${data.amount})`,
          });
        }
      } else {
        ctx.addIssue({
          path: ["allocations"],
          code: z.ZodIssueCode.custom,
          message:
            "Toutes les allocations doivent être exprimées soit en % soit en montants",
        });
      }
    }
  });

export default schemaOperation;
