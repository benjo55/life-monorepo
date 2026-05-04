import { ContractFinancialSupport } from "./ContractFinancialSupport";

export default interface Compartment {
  id: number;
  contractId: number;
  label: string;
  description?: string | null;
  isDefault: boolean;
  managementMode?: string | null;
  notes?: string | null;
  supports?: ContractFinancialSupport[];
  currentValue: number;
  createdDate: Date;
  updatedDate?: Date | null;
}