import ContractOptionType from "./ContractOptionType";

export default interface ContractOption {
  id: number;
  contractOptionTypeId: number;
  description?: string;
  isActive: boolean;
  customParameters?: string;
  optionType?: ContractOptionType; // pour affichage
}
