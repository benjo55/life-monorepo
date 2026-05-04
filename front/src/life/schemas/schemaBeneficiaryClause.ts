import { z } from "zod";

// ✅ Correction ici : preprocess + coercition + bornes
export const beneficiaryClausePersonSchema = z.object({
  clauseId: z.number().nullable().optional(),
  personId: z.number(),
  percentage: z.preprocess(
    (val) => (val === "" ? undefined : Number(val)),
    z
      .number({
        required_error: "La répartition est obligatoire",
        invalid_type_error: "La répartition doit être un nombre",
      })
      .min(0, "Minimum 0 %")
      .max(100, "Maximum 100 %")
  ),
  relationWithClause: z.string().min(1, {
    message: "La relation avec l’assuré est obligatoire",
  }),

  person: z.any().optional(),
  createdDate: z.coerce.date(),
  updatedDate: z.coerce.date(),
});

export const schemaBeneficiaryClause = z
  .object({
    clauseType: z.string().min(1, "Le type de clause est obligatoire"),
    locked: z.boolean(),
    contractId: z.number().min(1, "Un contrat doit être sélectionné"),
    description: z
      .string({
        required_error: "La description de la clause est obligatoire",
      })
      .min(1, "La description de la clause est obligatoire"),
    status: z.string().min(1, "Le statut de la clause est obligatoire"),
    beneficiaries: z.array(beneficiaryClausePersonSchema).optional(),
    createdDate: z.coerce.date(),
    updatedDate: z.coerce.date(),
  })
  .superRefine((data, ctx) => {
    if (data.clauseType === "Nominative") {
      const list = data.beneficiaries ?? [];

      // ✅ LOG 1 – Visualiser les objets bénéficiaires
      console.log("🧪 beneficiaries dans superRefine :", list);

      // ✅ LOG 2 – Total calculé
      const total = list.reduce((sum, b) => sum + Number(b.percentage ?? 0), 0);
      console.log("🧪 total des pourcentages :", total);
      console.log("superRefine input.beneficiaries", data.beneficiaries);

      if (list.length === 0) {
        ctx.addIssue({
          path: ["beneficiaries"],
          code: z.ZodIssueCode.custom,
          message: "Vous devez ajouter au moins un bénéficiaire",
        });
      }

      if (total !== 100) {
        ctx.addIssue({
          path: ["beneficiaries"],
          code: z.ZodIssueCode.custom,
          message: "La somme des pourcentages doit être exactement 100 %",
        });
      }

      list.forEach((b, index) => {
        if (!b.relationWithClause) {
          ctx.addIssue({
            path: ["beneficiaries", index, "relationWithClause"],
            code: z.ZodIssueCode.custom,
            message: "La relation avec l’assuré est obligatoire",
          });
        }
      });
    }
  });
