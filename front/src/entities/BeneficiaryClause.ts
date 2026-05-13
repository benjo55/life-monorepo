import { BeneficiaryClausePerson } from "./BeneficiaryClausePerson";
import Contract from "./Contract";

export default interface BeneficiaryClause {
  id: number;
  clauseType: string;
  locked: boolean;
  description: string;
  contractId: number;
  contractNumber?: string;
  contract?: Contract;
  status: string;
  beneficiaries: BeneficiaryClausePerson[];
  createdDate: Date;
  updatedDate: Date;
}
