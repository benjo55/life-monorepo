export interface OperationSupportAllocationDto {
  supportId: number;
  amount?: number;
  percentage?: number;
}

/* =========================================================
   PAYMENT DTOs
========================================================= */

export interface PaymentDetailsDtoTransfer {
  kind: "payment";
  mode: "transfer";
  sourceOfFunds?: string | null;
  bankReference?: string | null;
  frequency?: string | null;
  startDate?: string | null;
}

export interface PaymentDetailsDtoCheck {
  kind: "payment";
  mode: "check";
  checkNumber?: string | null;
  issuerName?: string | null;
  depositDate?: string | null;
}

export interface PaymentDetailsDtoSepa {
  kind: "payment";
  mode: "sepa";
  mandateId?: string | null;
  ibanMasked?: string | null;
  creditorId?: string | null;
  sequenceType?: "OOFF" | "FRST" | "RCUR" | "FNAL";
  frequency?: string | null;
  startDate?: string | null;
}

export type PaymentDetailsDto =
  | PaymentDetailsDtoTransfer
  | PaymentDetailsDtoCheck
  | PaymentDetailsDtoSepa;

/* =========================================================
   WITHDRAWAL DTOs
========================================================= */

export interface WithdrawalDetailsDtoOneShot {
  kind: "withdrawal";
  mode: "oneShot";
  grossAmount?: number;
  taxOption?: "PFU" | "IR";
  reason?: string | null;
  allocationMode?: "bySupport" | "byCompartment" | "byPercentage";
}

export interface WithdrawalDetailsDtoScheduled {
  kind: "withdrawal";
  mode: "scheduled";
  grossAmount: number;
  frequency: "monthly" | "quarterly" | "yearly";
  startDate: string;
  endDate?: string | null;
  revaluationRate?: number;
  taxOption?: "PFU" | "IR";
  allocationMode?: "bySupport" | "byCompartment" | "byPercentage";
}

export type WithdrawalDetailsDto =
  | WithdrawalDetailsDtoOneShot
  | WithdrawalDetailsDtoScheduled;

/* =========================================================
   ARBITRAGE DTO
========================================================= */

export interface ArbitrageDetailsDto {
  kind: "arbitrage";
  mode?: "manual" | "auto";
  motive?: string | null;
  rebalancePolicy?: "none" | "equalizeTargets";
}

/* =========================================================
   UNION CENTRALE
========================================================= */

export type OperationDetailsDto =
  | PaymentDetailsDto
  | WithdrawalDetailsDto
  | ArbitrageDetailsDto
  | null;

export interface OperationDto {
  id: number;
  contractId: number;
  type: string;
  status: string;
  operationDate: string;
  amount?: number;
  currency: string;
  details: OperationDetailsDto;

  allocations: OperationSupportAllocationDto[];
}
