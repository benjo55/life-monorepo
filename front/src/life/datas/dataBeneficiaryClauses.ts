import { z } from "zod";
import BeneficiaryClause from "../entities/BeneficiaryClause";
import { BeneficiaryClausePerson } from "../entities/BeneficiaryClausePerson";
import { schemaBeneficiaryClause } from "../schemas/schemaBeneficiaryClause";
import { dataContract } from "./dataContracts";
export type BeneficiaryClauseForm = z.infer<typeof schemaBeneficiaryClause>;

export const dataBeneficiaryClauses: BeneficiaryClause[] = [];

export const dataBeneficiaryClauseForm: BeneficiaryClauseForm = {
  clauseType: "Nominative",
  locked: false,
  description: "",
  status: "Active",
  contractId: 0,
  createdDate: new Date(),
  updatedDate: new Date(),
};

export const dataBeneficiaryClause: BeneficiaryClause = {
  id: 0,
  clauseType: "Nominative",
  locked: false,
  description: "",
  status: "",
  contractId: 0,
  beneficiaries: [] as BeneficiaryClausePerson[],
  contract: dataContract,
  createdDate: new Date(),
  updatedDate: new Date(),
};
