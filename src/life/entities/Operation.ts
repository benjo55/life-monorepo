// entities/Operation.ts
import {
  AdvanceDetailDto,
  ArbitrageDetailDto,
  PaymentDetailDto,
  WithdrawalDetailDto,
} from "../dtos/OperationDtos";
import Contract from "./Contract";
import Compartment from "./Compartment";
import { OperationSupportAllocation } from "./OperationSupportAllocation";

export default interface Operation {
  id: number;

  // 🔗 Contrat lié
  contractId: number;
  contract?: Contract; // ✅ ajout de l'objet complet

  // 🔗 Compartiment lié (optionnel)
  compartmentId?: number | null;
  compartment?: Compartment; // ✅ ajout de l'objet complet

  // Type & statut
  type: string; // Enum OperationType
  status: string; // Enum OperationStatus

  // Données génériques
  operationDate: Date;
  amount?: number | null;
  currency: string;

  // Détails spécifiques selon type d’opération
  withdrawalDetail?: WithdrawalDetailDto;
  arbitrageDetail?: ArbitrageDetailDto;
  advanceDetail?: AdvanceDetailDto;
  paymentDetail?: PaymentDetailDto;

  //Allocation
  allocations: OperationSupportAllocation[];

  // Audit
  createdDate: Date;
  updatedDate: Date;

  // Verrouillage
  locked: boolean;
}
