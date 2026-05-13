import BeneficiaryClause from "./BeneficiaryClause";
import Compartment from "./Compartment";
import { ContractFinancialSupport } from "./ContractFinancialSupport";
import ContractOption from "./ContractOption"; // À créer si besoin
import Document from "./Document"; // À créer si besoin
import Person from "./Person";
import Product from "./Product";

export default interface Contract {
  id: number;
  contractNumber: string;
  contractLabel: string;
  contractType: string;
  status: string;
  dateSign: Date;
  dateEffect: Date;
  dateMaturity?: Date;
  postalAddress: string;
  taxAddress: string;
  currency: string;

  personId: number;
  person?: Person;
  insuredPersons?: Person[]; // Liste d’assurés (lecture seule)
  insuredPersonIds?: number[]; // Liste d’ID d’assurés (pour création/édition)
  isJointContract: boolean;

  initialPremium: number;

  paidExecuted?: number; // Versements exécutés
  paidPending?: number; // Versements en attente
  totalPayments?: number; // Versements cumulés

  withdrawnExecuted?: number; // Retraits exécutés
  withdrawnPending?: number; // Retraits en attente
  totalWithdrawals?: number; // Retraits cumulés
  netInvested?: number; // Net investi (versements - retraits)
  totalFees?: number; // Frais cumulés
  performancePercent?: number; // Performance en %

  totalSwitches?: number; // Nombre d'arbitrages exécutés
  totalSwitchesAmount?: number; // Montant cumulé des arbitrages

  currentValue: number;
  redemptionValue?: number;

  paymentMode: string;
  scheduledPayment?: number;

  productId: number;
  product?: Product;

  beneficiaryClauseId: number;
  beneficiaryClause?: BeneficiaryClause;

  supports?: ContractFinancialSupport[]; // Répartition supports financiers
  options: ContractOption[]; // Options du contrat
  compartments: Compartment[]; // Liste des compartiments (IDs)

  documents: Document[]; // Pièces jointes

  advisorComment?: string;
  hasAlert: boolean;

  createdDate: Date;
  updatedDate: Date;
  createdByUserId: number;
  lastModifiedByUserId: number;
  externalReference: string;

  locked: boolean; // Pour le verrouillage
}
