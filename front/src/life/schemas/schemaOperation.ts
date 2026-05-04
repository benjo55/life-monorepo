import { z } from "zod";

// 🔹 Allocation sur supports pour une opération
export const operationSupportAllocationSchema = z.object({
  id: z.number().optional(),
  operationId: z.number().optional(),
  supportId: z.number({
    required_error: "Un support financier doit être sélectionné",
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

// 🔹 Détails Retrait
export const withdrawalDetailSchema = z.object({
  grossAmount: z.number().min(0).optional(),
  isScheduled: z.boolean().default(false).optional(),
  frequency: z.string().nullable().optional(),
  startDate: z.coerce.date().nullable().optional(), // ✅ ajout
});

// 🔹 Détails Arbitrage
export const arbitrageDetailSchema = z.object({
  fromSupportId: z.number().min(1).optional(),
  toSupportId: z.number().min(1).optional(),
  percentage: z.number().min(1).max(100).optional(),
});

// 🔹 Détails Avance
export const advanceDetailSchema = z.object({
  amount: z.number().min(0).optional(),
  interestRate: z.number().min(0).optional(),
  maturityDate: z.coerce.date().optional(),
});

// 🔹 Détails Versement
export const paymentDetailSchema = z.object({
  paymentMethod: z.string().min(2).optional().nullable(),
  frequency: z.string().nullable().optional(),
  startDate: z.coerce.date().nullable().optional(), // ✅ ajout
  sourceOfFunds: z.string().nullable().optional(),
  amount: z.number().min(0).optional(),
});

// 🔹 Opération
const schemaOperation = z
  .object({
    contractId: z
      .number({ required_error: "Un contrat doit être sélectionné" })
      .min(1),
    compartmentId: z.number().nullable().optional(),

    type: z.string({ required_error: "Le type d'opération est obligatoire" }),
    status: z.string().min(2, "Statut obligatoire"),

    operationDate: z.coerce.date(),
    amount: z.number().nullable().optional(),
    currency: z.string().min(3, "La devise est obligatoire"),

    withdrawalDetail: withdrawalDetailSchema.nullable().optional(),
    arbitrageDetail: arbitrageDetailSchema.nullable().optional(),
    advanceDetail: advanceDetailSchema.nullable().optional(),
    paymentDetail: paymentDetailSchema.nullable().optional(),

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
    switch (data.type) {
      // 🔹 Rachats
      case "ScheduledWithdrawal":
        if (!data.withdrawalDetail) {
          ctx.addIssue({
            path: ["withdrawalDetail"],
            code: z.ZodIssueCode.custom,
            message:
              "Les détails de retrait sont obligatoires pour un rachat programmé",
          });
        } else {
          if (data.withdrawalDetail.grossAmount === undefined) {
            ctx.addIssue({
              path: ["withdrawalDetail.grossAmount"],
              code: z.ZodIssueCode.custom,
              message: "Le montant brut est obligatoire",
            });
          }
          if (!data.withdrawalDetail.startDate) {
            ctx.addIssue({
              path: ["withdrawalDetail.startDate"],
              code: z.ZodIssueCode.custom,
              message:
                "La date de début est obligatoire pour un rachat programmé",
            });
          }
        }
        break;

      case "PartialWithdrawal":
      case "TotalWithdrawal":
        // ❌ aucun withdrawalDetail requis
        break;

      // 🔹 Arbitrage
      case "Arbitrage":
        if (!data.arbitrageDetail) {
          ctx.addIssue({
            path: ["arbitrageDetail"],
            code: z.ZodIssueCode.custom,
            message: "Les détails d'arbitrage sont obligatoires",
          });
        } else {
          if (
            data.arbitrageDetail.fromSupportId === undefined ||
            data.arbitrageDetail.toSupportId === undefined ||
            data.arbitrageDetail.percentage === undefined
          ) {
            ctx.addIssue({
              path: ["arbitrageDetail"],
              code: z.ZodIssueCode.custom,
              message: "Tous les champs arbitrage sont obligatoires",
            });
          }
        }
        break;

      // 🔹 Avance
      case "Advance":
        if (!data.advanceDetail) {
          ctx.addIssue({
            path: ["advanceDetail"],
            code: z.ZodIssueCode.custom,
            message: "Les détails d'avance sont obligatoires",
          });
        } else {
          if (
            data.advanceDetail.amount === undefined ||
            data.advanceDetail.interestRate === undefined ||
            data.advanceDetail.maturityDate === undefined
          ) {
            ctx.addIssue({
              path: ["advanceDetail"],
              code: z.ZodIssueCode.custom,
              message: "Tous les champs avance sont obligatoires",
            });
          }
        }
        break;

      // 🔹 Versements
      case "InitialPayment":
      case "ScheduledPayment":
      case "FreePayment":
        if (!data.paymentDetail) {
          ctx.addIssue({
            path: ["paymentDetail"],
            code: z.ZodIssueCode.custom,
            message: "Les détails de paiement sont obligatoires",
          });
        } else {
          if (
            !data.paymentDetail.paymentMethod ||
            data.paymentDetail.amount === undefined
          ) {
            ctx.addIssue({
              path: ["paymentDetail"],
              code: z.ZodIssueCode.custom,
              message:
                "Le mode de paiement et le montant sont obligatoires pour un versement",
            });
          }
          if (
            data.type === "ScheduledPayment" &&
            !data.paymentDetail.startDate
          ) {
            ctx.addIssue({
              path: ["paymentDetail.startDate"],
              code: z.ZodIssueCode.custom,
              message:
                "La date de début est obligatoire pour un versement programmé",
            });
          }
        }
        break;
    }
  });

export default schemaOperation;
