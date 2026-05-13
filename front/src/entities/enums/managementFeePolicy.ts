export const MANAGEMENT_FEE_FREQUENCIES = [
  "Monthly",
  "Quarterly",
  "Yearly",
] as const;

export type ManagementFeeFrequency =
  (typeof MANAGEMENT_FEE_FREQUENCIES)[number];

export const MANAGEMENT_FEE_PRORATA_METHODS = [
  "Periodic",
  "Actual365",
] as const;

export type ManagementFeeProrataMethod =
  (typeof MANAGEMENT_FEE_PRORATA_METHODS)[number];

export const MANAGEMENT_FEE_POSTING_MODES = [
  "UnitCancellation",
  "NetServedYield",
] as const;

export type ManagementFeePostingMode =
  (typeof MANAGEMENT_FEE_POSTING_MODES)[number];

export const MANAGEMENT_FEE_FREQUENCY_LABELS: Record<
  ManagementFeeFrequency,
  string
> = {
  Monthly: "Mensuel",
  Quarterly: "Trimestriel",
  Yearly: "Annuel",
};

export const MANAGEMENT_FEE_PRORATA_LABELS: Record<
  ManagementFeeProrataMethod,
  string
> = {
  Periodic: "Périodique",
  Actual365: "ACT/365",
};

export const MANAGEMENT_FEE_POSTING_MODE_LABELS: Record<
  ManagementFeePostingMode,
  string
> = {
  UnitCancellation: "Prélèvement en parts",
  NetServedYield: "Rendement servi net",
};
