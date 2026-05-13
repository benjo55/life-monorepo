// utils/operationLabels.ts

/**
 * Type TypeScript des opérations reconnues.
 */
export type OperationType =
  | "InitialPayment"
  | "ScheduledPayment"
  | "FreePayment"
  | "PartialWithdrawal"
  | "ScheduledWithdrawal"
  | "TotalWithdrawal"
  | "ManagementFee"
  | "OperationFee"
  | "ScheduledArbitrage"
  | "Arbitrage"
  | "Advance"
  | "Succession"
  | "Donation"
  | "BeneficiaryChange"
  | "Pledge"
  | "ConversionToAnnuity";

/**
 * Dictionnaire des types d'opérations :
 * - label : libellé français
 * - sign : sens du flux (+1, -1, ou 0)
 */
export const operationLabels: Record<
  OperationType,
  { label: string; sign: number }
> = {
  // Versements
  InitialPayment: { label: "Versement initial", sign: +1 },
  ScheduledPayment: { label: "Versement programmé", sign: +1 },
  FreePayment: { label: "Versement libre", sign: +1 },

  // Rachats
  PartialWithdrawal: { label: "Rachat partiel", sign: -1 },
  ScheduledWithdrawal: { label: "Rachat programmé", sign: -1 },
  TotalWithdrawal: { label: "Rachat total", sign: -1 },
  ManagementFee: { label: "Frais de gestion", sign: -1 },
  OperationFee: { label: "Frais d'opération", sign: -1 },

  // Autres opérations neutres
  Arbitrage: { label: "Arbitrage", sign: 0 },
  ScheduledArbitrage: { label: "Arbitrage programmé", sign: 0 },
  Advance: { label: "Avance", sign: 0 },
  Succession: { label: "Succession", sign: 0 },
  Donation: { label: "Donation", sign: 0 },
  BeneficiaryChange: { label: "Changement de bénéficiaire", sign: 0 },
  Pledge: { label: "Nantissement", sign: 0 },
  ConversionToAnnuity: { label: "Conversion en rente", sign: 0 },
};

/**
 * Mapping inverse FR → EN pour les formulaires ou filtres.
 */
export const operationLabelsFrToEn: Record<string, OperationType> =
  Object.fromEntries(
    Object.entries(operationLabels).map(([en, { label }]) => [label, en]),
  ) as Record<string, OperationType>;

/**
 * Récupère le libellé français à partir du code anglais.
 */
export const getOperationLabel = (type: string): string =>
  operationLabels[type as OperationType]?.label ?? type;

/**
 * Récupère le signe associé (+1, -1, 0).
 */
export const getOperationSign = (type: string): number =>
  operationLabels[type as OperationType]?.sign ?? 0;

/**
 * Récupère le code anglais à partir du libellé français.
 */
export const getOperationTypeFromLabel = (labelFr: string): OperationType =>
  operationLabelsFrToEn[labelFr] ?? (labelFr as OperationType);

// ---------------------
// Statuts d’opérations
// ---------------------
export const operationStatusLabels: Record<string, string> = {
  Pending: "En attente",
  Executed: "Exécutée",
  Cancelled: "Annulée",
  Failed: "Échouée",
};

/**
 * Renvoie le libellé français d’un statut d’opération.
 */
export const getOperationStatusLabel = (status: string): string =>
  operationStatusLabels[status] ?? status;

export const getAllocationLabel = (type: OperationType): string => {
  switch (type) {
    // 💰 VERSEMENTS
    case "InitialPayment":
    case "ScheduledPayment":
    case "FreePayment":
      return "Montant du versement";

    // 💸 RACHATS
    case "PartialWithdrawal":
    case "ScheduledWithdrawal":
    case "TotalWithdrawal":
    case "ManagementFee":
    case "OperationFee":
      return "Montant du rachat";

    // 🔁 ARBITRAGES
    case "Arbitrage":
    case "ScheduledArbitrage":
      return "Montant arbitrage";

    default:
      return "Montant";
  }
};

export const isArbitrageOperation = (type: OperationType) =>
  type === "Arbitrage" || type === "ScheduledArbitrage";
