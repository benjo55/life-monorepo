/* =========================================================
   PAYMENT
   mode discrimine le moyen de règlement
========================================================= */

export interface PaymentDetailsTransfer {
  kind: "payment";
  mode: "transfer";
  sourceOfFunds?: string | null;
  bankReference?: string | null;
  frequency?: string | null;
  startDate?: Date | null;
}

export interface PaymentDetailsCheck {
  kind: "payment";
  mode: "check";
  checkNumber?: string | null;
  issuerName?: string | null;
  depositDate?: Date | null;
}

export interface PaymentDetailsSepa {
  kind: "payment";
  mode: "sepa";
  mandateId?: string | null;
  ibanMasked?: string | null;
  creditorId?: string | null;
  sequenceType?: "OOFF" | "FRST" | "RCUR" | "FNAL";
  frequency?: string | null;
  startDate?: Date | null;
}

export type PaymentDetails =
  | PaymentDetailsTransfer
  | PaymentDetailsCheck
  | PaymentDetailsSepa;

/* =========================================================
   WITHDRAWAL
   mode discrimine ponctuel vs programmé
========================================================= */

export interface WithdrawalDetailsOneShot {
  kind: "withdrawal";
  mode: "oneShot";
  grossAmount?: number;
  taxOption?: "PFU" | "IR";
  reason?: string | null;
  allocationMode?: "bySupport" | "byCompartment" | "byPercentage";
}

export interface WithdrawalDetailsScheduled {
  kind: "withdrawal";
  mode: "scheduled";
  grossAmount: number;
  frequency: "monthly" | "quarterly" | "yearly";
  startDate: Date;
  endDate?: Date | null;
  revaluationRate?: number;
  taxOption?: "PFU" | "IR";
  allocationMode?: "bySupport" | "byCompartment" | "byPercentage";
}

export type WithdrawalDetails =
  | WithdrawalDetailsOneShot
  | WithdrawalDetailsScheduled;

/* =========================================================
   ARBITRAGE
   paramètres métier uniquement (pas les montants, dans allocations)
========================================================= */

export interface ArbitrageDetails {
  kind: "arbitrage";
  mode?: "manual" | "auto";
  motive?: string | null;
  rebalancePolicy?: "none" | "equalizeTargets";
}

/* =========================================================
   UNION CENTRALE
========================================================= */

export type OperationDetails =
  | PaymentDetails
  | WithdrawalDetails
  | ArbitrageDetails
  | null;
