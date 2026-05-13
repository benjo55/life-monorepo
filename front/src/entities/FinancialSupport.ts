// entities/FinancialSupport.ts

export default interface FinancialSupport {
  // Identification
  id: number;
  code: string;
  label: string;
  isin?: string | null;
  supportType?: string | null;
  currency?: string | null;
  status?: string | null;
  marketingName?: string | null;
  legalName?: string | null;
  AMFCode?: string | null;
  bloombergCode?: string | null;
  morningstarCode?: string | null;
  CUSIP?: string | null;
  SEDOL?: string | null;
  assetManager?: string | null;
  depositaryBank?: string | null;
  custodian?: string | null;
  inceptionDate?: Date | null;
  closureDate?: Date | null;
  isClosed?: boolean | null;

  // Classification
  assetClass?: string | null;
  subAssetClass?: string | null;
  geographicFocus?: string | null;
  sectorFocus?: string | null;
  capitalizationPolicy?: string | null;
  investmentStrategy?: string | null;
  legalForm?: string | null;
  managementStyle?: string | null;
  ucitsCategory?: string | null;

  // Caractéristiques financières
  minimumSubscription?: number | null;
  minimumHolding?: number | null;
  internalManagementFeeRate?: number | null;
  managementFee?: number | null;
  performanceFee?: number | null;
  turnoverRate?: number | null;
  aum?: number | null;
  isCapitalGuaranteed?: boolean | null;
  isCurrencyHedged?: boolean | null;
  benchmark?: string | null;
  contractManagementFeeOverrideRate?: number | null;
  contractManagementFeeOverrideFrequency?: string | null;
  contractManagementFeeOverrideProrataMethod?: string | null;
  contractManagementFeeOverridePostingMode?: string | null;
  contractManagementFeeOverrideEffectiveDate?: Date | null;
  contractManagementFeeOverrideEndDate?: Date | null;
  contractManagementFeeOverrideEnabled?: boolean | null;

  // ESG / SFDR / MIFID
  hasESGLabel?: boolean | null;
  esgLabel?: string | null;
  sfdrClassification?: string | null;
  esgScore?: number | null;
  esgScoreProvider?: string | null;
  mifidTargetMarket?: string | null;
  mifidRiskTolerance?: string | null;
  mifidClientType?: string | null;

  // Valorisation simplifiée
  lastValuationAmount?: number | null;
  lastValuationDate?: Date | null;
  weeklyVolatility?: number | null;
  maxDrawdown1Y?: number | null;

  // Distribution / Réseau
  distributor?: string | null;
  isAvailableOnline?: boolean | null;
  isAdvisedSale?: boolean | null;
  isEligiblePEA?: boolean | null;
  countryOfDistribution?: string | null;

  // Données techniques
  createdDate: Date;
  updatedDate: Date;

  // External references
  fundDomicile?: string | null;
  primaryListingMarket?: string | null;
  isFundOfFunds?: boolean | null;

  locked: boolean; // Pour le verrouillage
}
