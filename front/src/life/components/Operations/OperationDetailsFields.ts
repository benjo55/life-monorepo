// OperationDetailsFields.ts
// Génère les champs Field<any>[] pour la couche Details,
// compatibles avec generateOperationFieldsRead / generateOperationFieldsEdit.

import { OperationDetails } from "../../entities/OperationDetails";
import { OperationForm } from "../../datas/dataOperations";
import { Field } from "../Commons/interfaces";
import { dateFrench } from "../../../common/functions/functions";

const GROUP = "📋 Détails";

/* =========================================================
   HELPERS LABELS
========================================================= */

const PAYMENT_MODE_LABELS: Record<string, string> = {
  transfer: "Virement",
  check: "Chèque",
  sepa: "Prélèvement SEPA",
};

const WITHDRAWAL_MODE_LABELS: Record<string, string> = {
  oneShot: "Ponctuel",
  scheduled: "Programmé",
};

const ARBITRAGE_MODE_LABELS: Record<string, string> = {
  manual: "Manuel",
  auto: "Automatique",
};

const TAX_OPTION_LABELS: Record<string, string> = {
  PFU: "PFU (Flat Tax 30 %)",
  IR: "Barème IR",
};

const FREQUENCY_LABELS: Record<string, string> = {
  monthly: "Mensuel",
  quarterly: "Trimestriel",
  yearly: "Annuel",
};

const SEPA_SEQ_LABELS: Record<string, string> = {
  OOFF: "Unique (OOFF)",
  FRST: "Premier (FRST)",
  RCUR: "Récurrent (RCUR)",
  FNAL: "Dernier (FNAL)",
};

const ALLOC_MODE_LABELS: Record<string, string> = {
  bySupport: "Par support",
  byCompartment: "Par compartiment",
  byPercentage: "Par pourcentage",
};

/* =========================================================
   READ
========================================================= */

export function generateDetailsFieldsRead(
  details: OperationDetails,
): Field<any>[] {
  if (!details) return [];

  /* ---- PAYMENT ---- */
  if (details.kind === "payment") {
    const base: Field<any>[] = [
      {
        id: "details.mode",
        label: "Mode de règlement",
        value: PAYMENT_MODE_LABELS[details.mode] ?? details.mode,
        group: GROUP,
      },
    ];

    if (details.mode === "transfer") {
      if (details.sourceOfFunds)
        base.push({
          id: "details.sourceOfFunds",
          label: "Origine des fonds",
          value: details.sourceOfFunds,
          group: GROUP,
        });
      if (details.bankReference)
        base.push({
          id: "details.bankReference",
          label: "Référence bancaire",
          value: details.bankReference,
          group: GROUP,
        });
      if (details.frequency)
        base.push({
          id: "details.frequency",
          label: "Fréquence",
          value: FREQUENCY_LABELS[details.frequency] ?? details.frequency,
          group: GROUP,
        });
      if (details.startDate)
        base.push({
          id: "details.startDate",
          label: "Date de début",
          value: dateFrench(details.startDate),
          group: GROUP,
        });
    }

    if (details.mode === "check") {
      if (details.checkNumber)
        base.push({
          id: "details.checkNumber",
          label: "Numéro de chèque",
          value: details.checkNumber,
          group: GROUP,
        });
      if (details.issuerName)
        base.push({
          id: "details.issuerName",
          label: "Émetteur",
          value: details.issuerName,
          group: GROUP,
        });
      if (details.depositDate)
        base.push({
          id: "details.depositDate",
          label: "Date de dépôt",
          value: dateFrench(details.depositDate),
          group: GROUP,
        });
    }

    if (details.mode === "sepa") {
      if (details.mandateId)
        base.push({
          id: "details.mandateId",
          label: "Référence mandat",
          value: details.mandateId,
          group: GROUP,
        });
      if (details.ibanMasked)
        base.push({
          id: "details.ibanMasked",
          label: "IBAN",
          value: details.ibanMasked,
          group: GROUP,
        });
      if (details.creditorId)
        base.push({
          id: "details.creditorId",
          label: "Identifiant créancier",
          value: details.creditorId,
          group: GROUP,
        });
      if (details.sequenceType)
        base.push({
          id: "details.sequenceType",
          label: "Type de séquence",
          value: SEPA_SEQ_LABELS[details.sequenceType] ?? details.sequenceType,
          group: GROUP,
        });
      if (details.frequency)
        base.push({
          id: "details.frequency",
          label: "Fréquence",
          value: FREQUENCY_LABELS[details.frequency] ?? details.frequency,
          group: GROUP,
        });
      if (details.startDate)
        base.push({
          id: "details.startDate",
          label: "Date de début",
          value: dateFrench(details.startDate),
          group: GROUP,
        });
    }

    return base;
  }

  /* ---- WITHDRAWAL ---- */
  if (details.kind === "withdrawal") {
    const base: Field<any>[] = [
      {
        id: "details.mode",
        label: "Mode de retrait",
        value: WITHDRAWAL_MODE_LABELS[details.mode] ?? details.mode,
        group: GROUP,
      },
    ];

    if (details.allocationMode)
      base.push({
        id: "details.allocationMode",
        label: "Répartition du retrait",
        value: ALLOC_MODE_LABELS[details.allocationMode] ?? details.allocationMode,
        group: GROUP,
      });

    if (details.taxOption)
      base.push({
        id: "details.taxOption",
        label: "Option fiscale",
        value: TAX_OPTION_LABELS[details.taxOption] ?? details.taxOption,
        group: GROUP,
      });

    if (details.mode === "oneShot") {
      if (details.grossAmount != null)
        base.push({
          id: "details.grossAmount",
          label: "Montant brut",
          value: `${details.grossAmount.toFixed(2)} €`,
          group: GROUP,
        });
      if (details.reason)
        base.push({
          id: "details.reason",
          label: "Motif",
          value: details.reason,
          group: GROUP,
        });
    }

    if (details.mode === "scheduled") {
      base.push({
        id: "details.grossAmount",
        label: "Montant brut",
        value: `${details.grossAmount.toFixed(2)} €`,
        group: GROUP,
      });
      base.push({
        id: "details.frequency",
        label: "Fréquence",
        value: FREQUENCY_LABELS[details.frequency] ?? details.frequency,
        group: GROUP,
      });
      base.push({
        id: "details.startDate",
        label: "Date de début",
        value: dateFrench(details.startDate),
        group: GROUP,
      });
      if (details.endDate)
        base.push({
          id: "details.endDate",
          label: "Date de fin",
          value: dateFrench(details.endDate),
          group: GROUP,
        });
      if (details.revaluationRate != null)
        base.push({
          id: "details.revaluationRate",
          label: "Taux de revalorisation",
          value: `${details.revaluationRate} %`,
          group: GROUP,
        });
    }

    return base;
  }

  /* ---- ARBITRAGE ---- */
  if (details.kind === "arbitrage") {
    const base: Field<any>[] = [];

    if (details.mode)
      base.push({
        id: "details.mode",
        label: "Mode",
        value: ARBITRAGE_MODE_LABELS[details.mode] ?? details.mode,
        group: GROUP,
      });
    if (details.motive)
      base.push({
        id: "details.motive",
        label: "Motif",
        value: details.motive,
        group: GROUP,
      });
    if (details.rebalancePolicy)
      base.push({
        id: "details.rebalancePolicy",
        label: "Politique de rééquilibrage",
        value:
          details.rebalancePolicy === "equalizeTargets"
            ? "Égaliser les cibles"
            : "Aucune",
        group: GROUP,
      });

    return base;
  }

  return [];
}

/* =========================================================
   EDIT
========================================================= */

type SetForm = (form: OperationForm) => void;

/** Dérive le `kind` attendu à partir du type d'opération */
function kindFromType(
  operationType: string,
): "payment" | "withdrawal" | "arbitrage" | null {
  if (
    ["InitialPayment", "FreePayment", "ScheduledPayment"].includes(
      operationType,
    )
  )
    return "payment";
  if (
    ["PartialWithdrawal", "ScheduledWithdrawal", "TotalWithdrawal"].includes(
      operationType,
    )
  )
    return "withdrawal";
  if (operationType === "Arbitrage") return "arbitrage";
  return null;
}

export function generateDetailsFieldsEdit(
  entityForm: OperationForm,
  setEntityForm: SetForm,
): Field<any>[] {
  const kind = kindFromType(entityForm.type);
  if (!kind) return [];

  /** Helper: met à jour details de façon immutable */
  const patch = (partial: Record<string, unknown>) => {
    setEntityForm({
      ...entityForm,
      details: {
        ...(entityForm.details as any),
        kind,
        ...partial,
      },
    });
  };

  const currentMode = (entityForm.details as any)?.mode ?? null;

  /* ---- PAYMENT ---- */
  if (kind === "payment") {
    const fields: Field<any>[] = [
      {
        id: "details.mode",
        label: "Mode de règlement",
        type: "radio",
        value: currentMode ?? "transfer",
        items: [
          { value: "transfer", label: "Virement" },
          { value: "check", label: "Chèque" },
          { value: "sepa", label: "Prélèvement SEPA" },
        ],
        onChangeRadio: (val: string) => patch({ mode: val }),
        group: GROUP,
      },
    ];

    if (!currentMode || currentMode === "transfer") {
      fields.push(
        {
          id: "details.sourceOfFunds",
          label: "Origine des fonds",
          type: "text",
          value: (entityForm.details as any)?.sourceOfFunds ?? "",
          onChange: (e) =>
            patch({ sourceOfFunds: (e.target as HTMLInputElement).value }),
          group: GROUP,
        },
        {
          id: "details.bankReference",
          label: "Référence bancaire",
          type: "text",
          value: (entityForm.details as any)?.bankReference ?? "",
          onChange: (e) =>
            patch({ bankReference: (e.target as HTMLInputElement).value }),
          group: GROUP,
        },
        {
          id: "details.frequency",
          label: "Fréquence (si programmé)",
          type: "select",
          value: (entityForm.details as any)?.frequency ?? "",
          items: [
            { value: "", label: "—" },
            { value: "monthly", label: "Mensuel" },
            { value: "quarterly", label: "Trimestriel" },
            { value: "yearly", label: "Annuel" },
          ],
          onChange: (e) =>
            patch({ frequency: (e.target as HTMLInputElement).value || null }),
          group: GROUP,
        },
        {
          id: "details.startDate",
          label: "Date de début (si programmé)",
          type: "datetime-local",
          value: (entityForm.details as any)?.startDate ?? undefined,
          onChange: (e) =>
            patch({
              startDate: (e.target as HTMLInputElement).value || null,
            }),
          group: GROUP,
        },
      );
    }

    if (currentMode === "check") {
      fields.push(
        {
          id: "details.checkNumber",
          label: "Numéro de chèque",
          type: "text",
          value: (entityForm.details as any)?.checkNumber ?? "",
          onChange: (e) =>
            patch({ checkNumber: (e.target as HTMLInputElement).value }),
          group: GROUP,
        },
        {
          id: "details.issuerName",
          label: "Émetteur",
          type: "text",
          value: (entityForm.details as any)?.issuerName ?? "",
          onChange: (e) =>
            patch({ issuerName: (e.target as HTMLInputElement).value }),
          group: GROUP,
        },
        {
          id: "details.depositDate",
          label: "Date de dépôt",
          type: "datetime-local",
          value: (entityForm.details as any)?.depositDate ?? undefined,
          onChange: (e) =>
            patch({ depositDate: (e.target as HTMLInputElement).value || null }),
          group: GROUP,
        },
      );
    }

    if (currentMode === "sepa") {
      fields.push(
        {
          id: "details.mandateId",
          label: "Référence mandat",
          type: "text",
          value: (entityForm.details as any)?.mandateId ?? "",
          onChange: (e) =>
            patch({ mandateId: (e.target as HTMLInputElement).value }),
          group: GROUP,
        },
        {
          id: "details.ibanMasked",
          label: "IBAN",
          type: "text",
          value: (entityForm.details as any)?.ibanMasked ?? "",
          onChange: (e) =>
            patch({ ibanMasked: (e.target as HTMLInputElement).value }),
          group: GROUP,
        },
        {
          id: "details.creditorId",
          label: "Identifiant créancier",
          type: "text",
          value: (entityForm.details as any)?.creditorId ?? "",
          onChange: (e) =>
            patch({ creditorId: (e.target as HTMLInputElement).value }),
          group: GROUP,
        },
        {
          id: "details.sequenceType",
          label: "Type de séquence",
          type: "select",
          value: (entityForm.details as any)?.sequenceType ?? "",
          items: [
            { value: "", label: "—" },
            { value: "OOFF", label: "Unique (OOFF)" },
            { value: "FRST", label: "Premier (FRST)" },
            { value: "RCUR", label: "Récurrent (RCUR)" },
            { value: "FNAL", label: "Dernier (FNAL)" },
          ],
          onChange: (e) =>
            patch({ sequenceType: (e.target as HTMLInputElement).value || null }),
          group: GROUP,
        },
        {
          id: "details.frequency",
          label: "Fréquence",
          type: "select",
          value: (entityForm.details as any)?.frequency ?? "",
          items: [
            { value: "", label: "—" },
            { value: "monthly", label: "Mensuel" },
            { value: "quarterly", label: "Trimestriel" },
            { value: "yearly", label: "Annuel" },
          ],
          onChange: (e) =>
            patch({ frequency: (e.target as HTMLInputElement).value || null }),
          group: GROUP,
        },
        {
          id: "details.startDate",
          label: "Date de début",
          type: "datetime-local",
          value: (entityForm.details as any)?.startDate ?? undefined,
          onChange: (e) =>
            patch({ startDate: (e.target as HTMLInputElement).value || null }),
          group: GROUP,
        },
      );
    }

    return fields;
  }

  /* ---- WITHDRAWAL ---- */
  if (kind === "withdrawal") {
    const fields: Field<any>[] = [
      {
        id: "details.mode",
        label: "Mode de retrait",
        type: "radio",
        value: currentMode ?? "oneShot",
        items: [
          { value: "oneShot", label: "Ponctuel" },
          { value: "scheduled", label: "Programmé" },
        ],
        onChangeRadio: (val: string) => patch({ mode: val }),
        group: GROUP,
      },
      {
        id: "details.allocationMode",
        label: "Répartition du retrait",
        type: "radio",
        value: (entityForm.details as any)?.allocationMode ?? "bySupport",
        items: [
          { value: "bySupport", label: "Par support" },
          { value: "byCompartment", label: "Par compartiment" },
          { value: "byPercentage", label: "Par pourcentage" },
        ],
        onChangeRadio: (val: string) => patch({ allocationMode: val }),
        group: GROUP,
      },
      {
        id: "details.taxOption",
        label: "Option fiscale",
        type: "radio",
        value: (entityForm.details as any)?.taxOption ?? "PFU",
        items: [
          { value: "PFU", label: "PFU (Flat Tax 30 %)" },
          { value: "IR", label: "Barème IR" },
        ],
        onChangeRadio: (val: string) => patch({ taxOption: val }),
        group: GROUP,
      },
    ];

    if (!currentMode || currentMode === "oneShot") {
      fields.push(
        {
          id: "details.grossAmount",
          label: "Montant brut",
          type: "number",
          value: (entityForm.details as any)?.grossAmount ?? undefined,
          onChange: (e) =>
            patch({
              grossAmount: Number((e.target as HTMLInputElement).value) || undefined,
            }),
          group: GROUP,
        },
        {
          id: "details.reason",
          label: "Motif",
          type: "text",
          value: (entityForm.details as any)?.reason ?? "",
          onChange: (e) =>
            patch({ reason: (e.target as HTMLInputElement).value || null }),
          group: GROUP,
        },
      );
    }

    if (currentMode === "scheduled") {
      fields.push(
        {
          id: "details.grossAmount",
          label: "Montant brut",
          type: "number",
          value: (entityForm.details as any)?.grossAmount ?? undefined,
          onChange: (e) =>
            patch({
              grossAmount: Number((e.target as HTMLInputElement).value) || 0,
            }),
          group: GROUP,
        },
        {
          id: "details.frequency",
          label: "Fréquence",
          type: "select",
          value: (entityForm.details as any)?.frequency ?? "monthly",
          items: [
            { value: "monthly", label: "Mensuel" },
            { value: "quarterly", label: "Trimestriel" },
            { value: "yearly", label: "Annuel" },
          ],
          onChange: (e) =>
            patch({ frequency: (e.target as HTMLInputElement).value }),
          group: GROUP,
        },
        {
          id: "details.startDate",
          label: "Date de début",
          type: "datetime-local",
          value: (entityForm.details as any)?.startDate ?? undefined,
          onChange: (e) =>
            patch({ startDate: (e.target as HTMLInputElement).value }),
          group: GROUP,
        },
        {
          id: "details.endDate",
          label: "Date de fin",
          type: "datetime-local",
          value: (entityForm.details as any)?.endDate ?? undefined,
          onChange: (e) =>
            patch({ endDate: (e.target as HTMLInputElement).value || null }),
          group: GROUP,
        },
        {
          id: "details.revaluationRate",
          label: "Taux de revalorisation (%)",
          type: "number",
          value: (entityForm.details as any)?.revaluationRate ?? undefined,
          onChange: (e) =>
            patch({
              revaluationRate:
                Number((e.target as HTMLInputElement).value) || undefined,
            }),
          group: GROUP,
        },
      );
    }

    return fields;
  }

  /* ---- ARBITRAGE ---- */
  if (kind === "arbitrage") {
    return [
      {
        id: "details.mode",
        label: "Mode d'arbitrage",
        type: "radio",
        value: (entityForm.details as any)?.mode ?? "manual",
        items: [
          { value: "manual", label: "Manuel" },
          { value: "auto", label: "Automatique" },
        ],
        onChangeRadio: (val: string) => patch({ mode: val }),
        group: GROUP,
      },
      {
        id: "details.motive",
        label: "Motif",
        type: "text",
        value: (entityForm.details as any)?.motive ?? "",
        onChange: (e) =>
          patch({ motive: (e.target as HTMLInputElement).value || null }),
        group: GROUP,
      },
      {
        id: "details.rebalancePolicy",
        label: "Politique de rééquilibrage",
        type: "radio",
        value: (entityForm.details as any)?.rebalancePolicy ?? "none",
        items: [
          { value: "none", label: "Aucune" },
          { value: "equalizeTargets", label: "Égaliser les cibles" },
        ],
        onChangeRadio: (val: string) => patch({ rebalancePolicy: val }),
        group: GROUP,
      },
    ];
  }

  return [];
}
