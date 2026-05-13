// datas/dataFinancialSupportForm.ts
import { z } from "zod";
import schemaFinancialSupport from "../schemas/schemaFinancialSupport";
import FinancialSupport from "../entities/FinancialSupport";

export type FinancialSupportForm = z.infer<typeof schemaFinancialSupport>;

export const dataFinancialSupportForm: FinancialSupportForm = {
  // Identification
  code: "",
  label: "",
  isin: "",
  supportType: "",
  currency: "",
  status: "",
  marketingName: "",
  legalName: "",
  AMFCode: "",
  bloombergCode: "",
  morningstarCode: "",
  CUSIP: "",
  SEDOL: "",
  assetManager: "",
  depositaryBank: "",
  custodian: "",
  inceptionDate: null,
  closureDate: null,
  isClosed: false,

  // Classification
  assetClass: "",
  subAssetClass: "",
  geographicFocus: "",
  sectorFocus: "",
  capitalizationPolicy: "",
  investmentStrategy: "",
  legalForm: "",
  managementStyle: "",
  ucitsCategory: "",

  // Caractéristiques financières
  minimumSubscription: null,
  minimumHolding: null,
  internalManagementFeeRate: null,
  managementFee: null,
  performanceFee: null,
  turnoverRate: null,
  aum: null,
  isCapitalGuaranteed: false,
  isCurrencyHedged: false,
  benchmark: "",
  contractManagementFeeOverrideRate: null,
  contractManagementFeeOverrideFrequency: null,
  contractManagementFeeOverrideProrataMethod: null,
  contractManagementFeeOverridePostingMode: null,
  contractManagementFeeOverrideEffectiveDate: null,
  contractManagementFeeOverrideEndDate: null,
  contractManagementFeeOverrideEnabled: false,

  // ESG / SFDR / MIFID
  hasESGLabel: false,
  esgLabel: "",
  sfdrClassification: "",
  esgScore: null,
  esgScoreProvider: "",
  mifidTargetMarket: "",
  mifidRiskTolerance: "",
  mifidClientType: "",

  // Valorisation simplifiée
  lastValuationAmount: null,
  lastValuationDate: null,
  weeklyVolatility: null,
  maxDrawdown1Y: null,

  // Distribution / Réseau
  distributor: "",
  isAvailableOnline: false,
  isAdvisedSale: false,
  isEligiblePEA: false,
  countryOfDistribution: "",

  // Données techniques
  createdDate: new Date(),
  updatedDate: new Date(),

  // External references
  fundDomicile: "",
  primaryListingMarket: "",
  isFundOfFunds: false,
};

// Objet pour l’affichage/détail/lecture (exemple avec id=0 et dates à aujourd’hui)
export const dataFinancialSupport: FinancialSupport = {
  id: 0,
  ...dataFinancialSupportForm,
  locked: false, // Pour le verrouillage
};

// Objet initial pour pré-remplir un formulaire FinancialSupport

export const initialDataFinancialSupport = {
  // Identification
  id: 0,
  code: "",
  label: "",
  isin: "",
  supportType: "",
  currency: "",
  status: "",
  marketingName: "",
  legalName: "",
  AMFCode: "",
  bloombergCode: "",
  morningstarCode: "",
  CUSIP: "",
  SEDOL: "",
  assetManager: "",
  depositaryBank: "",
  custodian: "",
  inceptionDate: new Date(),
  closureDate: new Date(),
  isClosed: false,

  // Classification
  assetClass: "",
  subAssetClass: "",
  geographicFocus: "",
  sectorFocus: "",
  capitalizationPolicy: "",
  investmentStrategy: "",
  legalForm: "",
  managementStyle: "",
  ucitsCategory: "",

  // Caractéristiques financières
  minimumSubscription: null,
  minimumHolding: null,
  internalManagementFeeRate: null,
  managementFee: null,
  performanceFee: null,
  turnoverRate: null,
  aum: null,
  isCapitalGuaranteed: false,
  isCurrencyHedged: false,
  benchmark: "",
  contractManagementFeeOverrideRate: null,
  contractManagementFeeOverrideFrequency: null,
  contractManagementFeeOverrideProrataMethod: null,
  contractManagementFeeOverridePostingMode: null,
  contractManagementFeeOverrideEffectiveDate: null,
  contractManagementFeeOverrideEndDate: null,
  contractManagementFeeOverrideEnabled: false,

  // ESG / SFDR / MIFID
  hasESGLabel: false,
  esgLabel: "",
  sfdrClassification: "",
  esgScore: null,
  esgScoreProvider: "",
  mifidTargetMarket: "",
  mifidRiskTolerance: "",
  mifidClientType: "",

  // Valorisation simplifiée
  lastValuationAmount: null,
  lastValuationDate: new Date(),
  weeklyVolatility: null,
  maxDrawdown1Y: null,

  // Distribution / Réseau
  distributor: "",
  isAvailableOnline: false,
  isAdvisedSale: false,
  isEligiblePEA: false,
  countryOfDistribution: "",

  // Données techniques
  createdDate: new Date(),
  updatedDate: new Date(),

  // External references
  fundDomicile: "",
  primaryListingMarket: "",
  isFundOfFunds: false,
};
