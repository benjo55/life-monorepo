import Person from "./Person";

export interface BeneficiaryClausePerson {
  clauseId: number;
  personId: number;
  relationWithClause: string;
  percentage: number;
  person?: Person;
  createdDate: Date;
  updatedDate: Date;
  isNew?: boolean; // true si créé via la modale, false si sélectionné
}

export interface BeneficiaryListPerson {
  personId: number;
  lastName: string;
  firstName: string;
  relationWithClause: string;
  percentage: number;
}
export interface BeneficiaryClauseListItem {
  id: number;
  clauseType: string;
  locked: boolean;
  description: string;
  status: string;
  contractNumber: string;
  beneficiaries: BeneficiaryListPerson[];
  createdDate: string;
  updatedDate?: string;
}
