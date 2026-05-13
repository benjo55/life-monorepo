import { ContractFamily } from "./enums/contractFamily";
import {
  ManagementFeeFrequency,
  ManagementFeePostingMode,
  ManagementFeeProrataMethod,
} from "./enums/managementFeePolicy";

export default interface Product {
  id: number;
  productCode: string;
  productName: string;
  createdDate: Date;
  updatedDate: Date;
  contractCount: number;
  insurerId: number;
  locked: boolean;
  contractFamily?: ContractFamily;
  contractFamilyLabel?: string;
  defaultManagementFeeRate?: number | null;
  defaultManagementFeeFrequency?: ManagementFeeFrequency | null;
  defaultManagementFeeProrataMethod?: ManagementFeeProrataMethod | null;
  defaultManagementFeePostingMode?: ManagementFeePostingMode | null;
  defaultManagementFeeEffectiveDate?: Date | null;
  defaultManagementFeeEndDate?: Date | null;
  defaultManagementFeeIsEnabled?: boolean | null;
}
