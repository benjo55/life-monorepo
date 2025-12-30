import { z } from "zod";
import Contract from "../entities/Contract";
import schemaContract from "../schemas/schemaContract";
import { dataPerson } from "./dataPersons";
import { dataProduct } from "./dataProducts";
import { ContractFinancialSupport } from "../entities/ContractFinancialSupport";

export type ContractForm = z.infer<typeof schemaContract>;

export const dataContracts: Contract[] = []; // Liste des contrats vide

// Formulaire de contrat initial
export const dataContractForm: ContractForm = {
  contractNumber: "",
  contractLabel: "",
  contractType: "Assurance",
  status: "Actif",
  dateSign: new Date(),
  dateEffect: new Date(),
  dateMaturity: new Date(),
  postalAddress: "",
  taxAddress: "",
  currency: "EUR",

  personId: 0,
  insuredPersonIds: [],
  isJointContract: false,

  initialPremium: 0,
  totalPayments: 0,
  currentValue: 0,
  redemptionValue: undefined, // ✅ déjà bon

  paymentMode: "",
  scheduledPayment: undefined,

  productId: 0,

  beneficiaryClauseId: 0, // ✅ éviter undefined ici (si le modèle `Contract` l'attend en number)

  managementFeesRate: undefined,
  exitFeesRate: undefined,

  options: [],
  documents: [],
  compartments: [], // Liste des compartiments vide

  advisorComment: "",
  hasAlert: false,

  createdDate: new Date(),
  updatedDate: new Date(),
  createdByUserId: 0,
  lastModifiedByUserId: 0,
  externalReference: "",
  locked: false,
};

// Contrat initial vide
export const dataContract: Contract = {
  id: 0,
  contractNumber: "",
  contractLabel: "",
  contractType: "",
  status: "",
  dateSign: new Date(),
  dateEffect: new Date(),
  dateMaturity: new Date(),
  postalAddress: "",
  taxAddress: "",
  currency: "EUR",

  personId: 0,
  person: dataPerson,
  insuredPersons: [],
  insuredPersonIds: [],
  isJointContract: false,

  initialPremium: 0,
  totalPayments: 0,
  currentValue: 0,
  redemptionValue: 0,

  paymentMode: "",
  scheduledPayment: 0,

  productId: 0,
  product: dataProduct,

  beneficiaryClauseId: 0,
  beneficiaryClause: undefined,

  supports: [] as ContractFinancialSupport[],
  options: [],
  documents: [],
  compartments: [], // Liste des compartiments vide

  advisorComment: "",
  hasAlert: false,

  createdDate: new Date(),
  updatedDate: new Date(),
  createdByUserId: 0,
  lastModifiedByUserId: 0,
  externalReference: "",
  locked: false, // Pour le verrouillage
};
