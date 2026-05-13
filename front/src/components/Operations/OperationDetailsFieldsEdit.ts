import { OperationForm } from "../../datas/dataOperations";
import {
  ArbitrageDetails,
  OperationDetails,
  PaymentDetails,
  WithdrawalDetails,
} from "../../entities/OperationDetails";
import { Field } from "../Commons/interfaces";

const GROUP = "📋 Détails";

type SetForm = (form: OperationForm) => void;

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
    [
      "PartialWithdrawal",
      "ScheduledWithdrawal",
      "TotalWithdrawal",
      "ManagementFee",
      "OperationFee",
    ].includes(operationType)
  )
    return "withdrawal";
  if (operationType === "Arbitrage") return "arbitrage";
  return null;
}

export function generateDetailsFieldsEdit(
  entityForm: OperationForm,
  setEntityForm: SetForm,
): Field<OperationDetails>[] {
  const kind = kindFromType(entityForm.type);
  if (!kind) return [];

  const patch = (partial: Record<string, unknown>) => {
    setEntityForm({
      ...entityForm,
      details: {
        ...entityForm.details,
        kind,
        ...partial,
      } as OperationDetails,
    });
  };

  const typedDetails = entityForm.details as
    | PaymentDetails
    | WithdrawalDetails
    | ArbitrageDetails
    | null;
  const currentMode = (typedDetails as { mode?: string } | null)?.mode ?? null;

  if (kind === "payment") {
    const fields: Field<OperationDetails>[] = [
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
      const pd =
        typedDetails?.kind === "payment" && typedDetails?.mode === "transfer"
          ? typedDetails
          : null;
      fields.push(
        {
          id: "details.sourceOfFunds",
          label: "Origine des fonds",
          type: "text",
          value: pd?.sourceOfFunds ?? "",
          onChange: (e) =>
            patch({ sourceOfFunds: (e.target as HTMLInputElement).value }),
          group: GROUP,
        },
        {
          id: "details.bankReference",
          label: "Référence bancaire",
          type: "text",
          value: pd?.bankReference ?? "",
          onChange: (e) =>
            patch({ bankReference: (e.target as HTMLInputElement).value }),
          group: GROUP,
        },
        {
          id: "details.frequency",
          label: "Fréquence (si programmé)",
          type: "select",
          value: pd?.frequency ?? "",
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
          value: pd?.startDate ?? undefined,
          onChange: (e) =>
            patch({
              startDate: (e.target as HTMLInputElement).value || null,
            }),
          group: GROUP,
        },
      );
    }

    if (currentMode === "check") {
      const pd =
        typedDetails?.kind === "payment" && typedDetails?.mode === "check"
          ? typedDetails
          : null;
      fields.push(
        {
          id: "details.checkNumber",
          label: "Numéro de chèque",
          type: "text",
          value: pd?.checkNumber ?? "",
          onChange: (e) =>
            patch({ checkNumber: (e.target as HTMLInputElement).value }),
          group: GROUP,
        },
        {
          id: "details.issuerName",
          label: "Émetteur",
          type: "text",
          value: pd?.issuerName ?? "",
          onChange: (e) =>
            patch({ issuerName: (e.target as HTMLInputElement).value }),
          group: GROUP,
        },
        {
          id: "details.depositDate",
          label: "Date de dépôt",
          type: "datetime-local",
          value: pd?.depositDate ?? undefined,
          onChange: (e) =>
            patch({
              depositDate: (e.target as HTMLInputElement).value || null,
            }),
          group: GROUP,
        },
      );
    }

    if (currentMode === "sepa") {
      const pd =
        typedDetails?.kind === "payment" && typedDetails?.mode === "sepa"
          ? typedDetails
          : null;
      fields.push(
        {
          id: "details.mandateId",
          label: "Référence mandat",
          type: "text",
          value: pd?.mandateId ?? "",
          onChange: (e) =>
            patch({ mandateId: (e.target as HTMLInputElement).value }),
          group: GROUP,
        },
        {
          id: "details.ibanMasked",
          label: "IBAN",
          type: "text",
          value: pd?.ibanMasked ?? "",
          onChange: (e) =>
            patch({ ibanMasked: (e.target as HTMLInputElement).value }),
          group: GROUP,
        },
        {
          id: "details.creditorId",
          label: "Identifiant créancier",
          type: "text",
          value: pd?.creditorId ?? "",
          onChange: (e) =>
            patch({ creditorId: (e.target as HTMLInputElement).value }),
          group: GROUP,
        },
        {
          id: "details.sequenceType",
          label: "Type de séquence",
          type: "select",
          value: pd?.sequenceType ?? "",
          items: [
            { value: "", label: "—" },
            { value: "OOFF", label: "Unique (OOFF)" },
            { value: "FRST", label: "Premier (FRST)" },
            { value: "RCUR", label: "Récurrent (RCUR)" },
            { value: "FNAL", label: "Dernier (FNAL)" },
          ],
          onChange: (e) =>
            patch({
              sequenceType: (e.target as HTMLInputElement).value || null,
            }),
          group: GROUP,
        },
        {
          id: "details.frequency",
          label: "Fréquence",
          type: "select",
          value: pd?.frequency ?? "",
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
          value: pd?.startDate ?? undefined,
          onChange: (e) =>
            patch({ startDate: (e.target as HTMLInputElement).value || null }),
          group: GROUP,
        },
      );
    }

    return fields;
  }

  if (kind === "withdrawal") {
    const wd = typedDetails?.kind === "withdrawal" ? typedDetails : null;
    const fields: Field<OperationDetails>[] = [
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
        value: wd?.allocationMode ?? "bySupport",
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
        value: wd?.taxOption ?? "PFU",
        items: [
          { value: "PFU", label: "PFU (Flat Tax 30 %)" },
          { value: "IR", label: "Barème IR" },
        ],
        onChangeRadio: (val: string) => patch({ taxOption: val }),
        group: GROUP,
      },
    ];

    if (!currentMode || currentMode === "oneShot") {
      const wdOs = wd?.mode === "oneShot" ? wd : null;
      fields.push(
        {
          id: "details.grossAmount",
          label: "Montant brut",
          type: "number",
          value: wdOs?.grossAmount ?? undefined,
          onChange: (e) =>
            patch({
              grossAmount:
                Number((e.target as HTMLInputElement).value) || undefined,
            }),
          group: GROUP,
        },
        {
          id: "details.reason",
          label: "Motif",
          type: "text",
          value: wdOs?.reason ?? "",
          onChange: (e) =>
            patch({ reason: (e.target as HTMLInputElement).value || null }),
          group: GROUP,
        },
      );
    }

    if (currentMode === "scheduled") {
      const wdSch = wd?.mode === "scheduled" ? wd : null;
      fields.push(
        {
          id: "details.grossAmount",
          label: "Montant brut",
          type: "number",
          value: wdSch?.grossAmount ?? undefined,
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
          value: wdSch?.frequency ?? "monthly",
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
          value: wdSch?.startDate ?? undefined,
          onChange: (e) =>
            patch({ startDate: (e.target as HTMLInputElement).value }),
          group: GROUP,
        },
        {
          id: "details.endDate",
          label: "Date de fin",
          type: "datetime-local",
          value: wdSch?.endDate ?? undefined,
          onChange: (e) =>
            patch({ endDate: (e.target as HTMLInputElement).value || null }),
          group: GROUP,
        },
        {
          id: "details.revaluationRate",
          label: "Taux de revalorisation (%)",
          type: "number",
          value: wdSch?.revaluationRate ?? undefined,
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

  if (kind === "arbitrage") {
    const ad = typedDetails?.kind === "arbitrage" ? typedDetails : null;
    return [
      {
        id: "details.mode",
        label: "Mode d'arbitrage",
        type: "radio",
        value: ad?.mode ?? "manual",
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
        value: ad?.motive ?? "",
        onChange: (e) =>
          patch({ motive: (e.target as HTMLInputElement).value || null }),
        group: GROUP,
      },
      {
        id: "details.rebalancePolicy",
        label: "Politique de rééquilibrage",
        type: "radio",
        value: ad?.rebalancePolicy ?? "none",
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
