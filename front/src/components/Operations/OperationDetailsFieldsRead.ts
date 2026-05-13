import { dateFrench } from "../../common/functions/functions";
import { Field } from "../Commons/interfaces";
import { OperationDetails } from "../../entities/OperationDetails";

const GROUP = "📋 Détails";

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

export function generateDetailsFieldsRead(
  details: OperationDetails,
): Field<OperationDetails>[] {
  if (!details) return [];

  if (details.kind === "payment") {
    const base: Field<OperationDetails>[] = [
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

  if (details.kind === "withdrawal") {
    const base: Field<OperationDetails>[] = [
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
        value:
          ALLOC_MODE_LABELS[details.allocationMode] ?? details.allocationMode,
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

  if (details.kind === "arbitrage") {
    const base: Field<OperationDetails>[] = [];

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
