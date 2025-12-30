export const OPERATION_TYPE_LABELS: Record<string, string> = {
  InitialPayment: "Versement initial",
  ScheduledPayment: "Versement programmé",
  FreePayment: "Versement libre",
  PartialWithdrawal: "Rachat partiel",
  ScheduledWithdrawal: "Rachat programmé",
  TotalWithdrawal: "Rachat total",
  Arbitrage: "Arbitrage",
  Advance: "Avance",
  Succession: "Succession",
  Donation: "Donation",
  BeneficiaryChange: "Changement de bénéficiaire",
  Pledge: "Nantissement",
  ConversionToAnnuity: "Conversion en rente",
};

export const OPERATION_STATUS_LABELS: Record<string, string> = {
  Pending: "En attente",
  Executed: "Exécutée",
  Cancelled: "Annulée",
  Failed: "Échouée",
};
