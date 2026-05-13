// schemas/schemaFinancialSupport.ts
import { z } from "zod";
import {
  MANAGEMENT_FEE_FREQUENCIES,
  MANAGEMENT_FEE_POSTING_MODES,
  MANAGEMENT_FEE_PRORATA_METHODS,
} from "../entities/enums/managementFeePolicy";

// Exemple d’énumérations (adapte-les selon tes besoins ou laisse en string)
// const supportTypes = ["UCITS", "ETF", "PEA", "SICAV", "FCP", "Autre"];
// const statusList = ["Actif", "Inactif", "Clos", "Gelé"];

const schemaFinancialSupport = z.object({
  // Identification
  id: z.number().int().nonnegative().optional(),
  code: z.string().min(1, { message: "Le code est obligatoire" }),
  label: z.string().min(1, { message: "Le libellé est obligatoire" }),
  isin: z.string().optional().nullable(),
  supportType: z.string().optional().nullable(), // ou z.enum(supportTypes)
  currency: z.string().optional().nullable(),
  status: z.string().optional().nullable(), // ou z.enum(statusList)
  marketingName: z.string().optional().nullable(),
  legalName: z.string().optional().nullable(),
  AMFCode: z.string().optional().nullable(),
  bloombergCode: z.string().optional().nullable(),
  morningstarCode: z.string().optional().nullable(),
  CUSIP: z.string().optional().nullable(),
  SEDOL: z.string().optional().nullable(),
  assetManager: z.string().optional().nullable(),
  depositaryBank: z.string().optional().nullable(),
  custodian: z.string().optional().nullable(),
  inceptionDate: z.coerce.date().nullable().optional(),
  closureDate: z.coerce.date().nullable().optional(),
  isClosed: z.boolean().optional(),

  // Classification
  assetClass: z.string().optional().nullable(),
  subAssetClass: z.string().optional().nullable(),
  geographicFocus: z.string().optional().nullable(),
  sectorFocus: z.string().optional().nullable(),
  capitalizationPolicy: z.string().optional().nullable(),
  investmentStrategy: z.string().optional().nullable(),
  legalForm: z.string().optional().nullable(),
  managementStyle: z.string().optional().nullable(),
  ucitsCategory: z.string().optional().nullable(),

  // Caractéristiques financières
  minimumSubscription: z.number().nullable().optional(),
  minimumHolding: z.number().nullable().optional(),
  internalManagementFeeRate: z.number().nullable().optional(),
  managementFee: z.number().nullable().optional(),
  performanceFee: z.number().nullable().optional(),
  turnoverRate: z.number().nullable().optional(),
  aum: z.number().nullable().optional(),
  isCapitalGuaranteed: z.boolean().nullable().optional(),
  isCurrencyHedged: z.boolean().nullable().optional(),
  benchmark: z.string().optional().nullable(),
  contractManagementFeeOverrideRate: z.number().nullable().optional(),
  contractManagementFeeOverrideFrequency: z
    .enum(MANAGEMENT_FEE_FREQUENCIES)
    .nullable()
    .optional(),
  contractManagementFeeOverrideProrataMethod: z
    .enum(MANAGEMENT_FEE_PRORATA_METHODS)
    .nullable()
    .optional(),
  contractManagementFeeOverridePostingMode: z
    .enum(MANAGEMENT_FEE_POSTING_MODES)
    .nullable()
    .optional(),
  contractManagementFeeOverrideEffectiveDate: z.coerce
    .date()
    .nullable()
    .optional(),
  contractManagementFeeOverrideEndDate: z.coerce.date().nullable().optional(),
  contractManagementFeeOverrideEnabled: z.boolean().nullable().optional(),

  // ESG / SFDR / MIFID
  hasESGLabel: z.boolean().nullable().optional(),
  esgLabel: z.string().optional().nullable(),
  sfdrClassification: z.string().optional().nullable(),
  esgScore: z.number().nullable().optional(),
  esgScoreProvider: z.string().optional().nullable(),
  mifidTargetMarket: z.string().optional().nullable(),
  mifidRiskTolerance: z.string().optional().nullable(),
  mifidClientType: z.string().optional().nullable(),

  // Valorisation simplifiée
  lastValuationAmount: z.number().nullable().optional(),
  lastValuationDate: z.coerce.date().nullable().optional(),
  weeklyVolatility: z.number().nullable().optional(),
  maxDrawdown1Y: z.number().nullable().optional(),

  // Distribution / Réseau
  distributor: z.string().optional().nullable(),
  isAvailableOnline: z.boolean().nullable().optional(),
  isAdvisedSale: z.boolean().nullable().optional(),
  isEligiblePEA: z.boolean().nullable().optional(),
  countryOfDistribution: z.string().optional().nullable(),

  // Données techniques
  createdDate: z.coerce.date(),
  updatedDate: z.coerce.date(),

  // External references
  fundDomicile: z.string().optional().nullable(),
  primaryListingMarket: z.string().optional().nullable(),
  isFundOfFunds: z.boolean().nullable().optional(),
});

export default schemaFinancialSupport;
