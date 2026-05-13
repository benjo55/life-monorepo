import { ContractFamily, ExitMode } from "./enums/contractFamily";

export enum FiscalEventType {
  PartialWithdrawal = 0,
  FullWithdrawal = 1,
  Arbitrage = 2,
  Advance = 3,
  ProgrammedWithdrawal = 4,
  AnnuityConversion = 5,
  Death = 6,
}

export enum TaxResidency {
  France = 0,
  Eee = 1,
  NonEee = 2,
}

export enum PerCompartmentType {
  VoluntaryDeducted = 0,
  VoluntaryNonDeducted = 1,
  EmployeeSavings = 2,
  Mandatory = 3,
}

export enum BeneficiaryRelation {
  Unknown = 0,
  Spouse = 1,
  PacsPartner = 2,
  Child = 3,
  Parent = 4,
  Other = 5,
  LegalEntity = 6,
}

export interface PerCompartmentInput {
  type: PerCompartmentType;
  capitalAmount: number;
  gainAmount: number;
}

export interface BeneficiaryAllocationInput {
  name?: string;
  relation: BeneficiaryRelation;
  sharePercent: number;
  isExempt?: boolean;
  isUsufructuary?: boolean;
}

export default interface TaxProfile {
  id: number;
  contractFamily: ContractFamily;
  contractFamilyLabel: string;
  label: string;
  description?: string;

  // Entrée
  entryDeductible: boolean;
  entryDeductionCap?: number;

  // Seuil durée
  durationThresholdYears: number;

  // IR rachats
  irRateBeforeThreshold: number;
  irRateAfterThreshold: number;
  contributionCapForReducedRate?: number;
  irRateAboveContributionCap: number;

  // PS
  socialChargesRate: number;

  // Abattements
  gainAllowanceSingle?: number;
  gainAllowanceCouple?: number;

  // Exonérations
  irExemptAfterThreshold: boolean;
  socialChargesExemptAfterThreshold: boolean;

  // Décès 990 I
  hasDeathTaxArticle990I: boolean;
  death990I_AllowancePerBeneficiary?: number;
  death990I_Rate1?: number;
  death990I_Rate1Threshold?: number;
  death990I_Rate2?: number;

  // Décès 757 B
  hasDeathTaxArticle757B: boolean;
  death757B_GlobalAllowance?: number;

  // Sortie
  exitMode: ExitMode;
  renteTaxedAsPension: boolean;
  rentePartImposable?: number;

  // Options
  canChooseBareme: boolean;
  hasSuccessionBenefit: boolean;
  locked: boolean;
  createdDate: string;
  updatedDate?: string;
}

// ─── Simulation ────────────────────────────────────────────────────────────────

export interface TaxSimulationRequest {
  taxProfileId: number;
  contractDurationYears: number;
  grossWithdrawal: number;
  gainAmount: number;
  totalContributionsAllContracts: number;
  isCouple: boolean;
  exitMode: ExitMode;
  eventType?: FiscalEventType;
  applyProgressiveScale?: boolean;
  progressiveScaleRate?: number;
  residency?: TaxResidency;
  isNonResidentFiscal?: boolean;
  isAdvance?: boolean;
  socialChargesExemptByTreaty?: boolean;
  alreadyPaidSocialCharges?: number;
  ageAtFirstAnnuityPayment?: number;
  perCompartments?: PerCompartmentInput[];
  contributionsBefore70: number;
  contributionsAfter70: number;
  beneficiaryCount: number;
  deathCapital: number;
  beneficiaries?: BeneficiaryAllocationInput[];
  isDismemberedClause?: boolean;
  usufructSharePercent?: number;
  usufructuaryAgeAtDeath?: number;
}

export interface WithdrawalTaxDetail {
  grossGain: number;
  gainAllowanceApplied: number;
  netTaxableGain: number;
  irRate: number;
  irAmount: number;
  socialChargesRate: number;
  socialChargesAmount: number;
  totalTax: number;
  netWithdrawal: number;
  effectiveTaxRate: number;
  breakdown: string[];
  perCompartmentTaxes?: PerCompartmentTaxDetail[];
}

export interface RenteTaxDetail {
  partImposable?: number;
  taxedAsPension: boolean;
  notes: string[];
}

export interface DeathTaxDetail {
  article990I_TaxableBase?: number;
  article990I_AllowanceTotal?: number;
  article990I_TaxAmount?: number;
  article757B_TaxableContributions?: number;
  article757B_AllowanceApplied?: number;
  article757B_TaxableAfterAllowance?: number;
  beneficiaryTaxAllocations?: BeneficiaryTaxAllocationDetail[];
  appliedUsufructSharePercent?: number;
  notes: string[];
}

export interface PerCompartmentTaxDetail {
  type: PerCompartmentType;
  capitalTaxable: number;
  gainTaxable: number;
  irAmount: number;
  socialChargesAmount: number;
  totalTax: number;
  notes: string[];
}

export interface BeneficiaryTaxAllocationDetail {
  beneficiaryLabel: string;
  relation: BeneficiaryRelation;
  isExempt: boolean;
  allocationPercent: number;
  baseBefore70: number;
  baseAfter70: number;
  allowance990I: number;
  taxable990I: number;
  tax990I: number;
  allowance757BShare: number;
  taxable757B: number;
  notes: string[];
}

export interface TaxSimulationResult {
  taxProfileId: number;
  profileLabel: string;
  contractFamily: ContractFamily;
  isAfterDurationThreshold: boolean;
  appliedTaxRuleVersionId?: number;
  taxComputationId?: number;
  eventType?: FiscalEventType;
  withdrawalTax?: WithdrawalTaxDetail;
  renteTax?: RenteTaxDetail;
  deathTax?: DeathTaxDetail;
  notes: string[];
  warnings?: string[];
}

export interface TaxComputation {
  id: number;
  taxProfileId: number;
  taxRuleVersionId?: number;
  eventType: FiscalEventType;
  grossWithdrawal: number;
  gainAmount: number;
  totalTax?: number;
  createdDate: string;
}
