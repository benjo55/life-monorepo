// entities/Operation.ts
import Contract from "./Contract";
import { OperationSupportAllocation } from "./OperationSupportAllocation";
import { OperationDetails } from "./OperationDetails";

export default interface Operation {
  id: number;

  // 🔗 Contrat lié
  contractId: number;
  contract?: Contract; // ✅ ajout de l'objet complet

  // Type & statut
  type: string; // Enum OperationType
  status: string; // Enum OperationStatus

  // Données génériques
  operationDate: Date;
  executionDate?: Date | null;
  amount?: number | null;
  currency: string;

  details: OperationDetails;

  //Allocation
  allocations: OperationSupportAllocation[];

  // Audit
  createdDate: Date;
  updatedDate: Date;

  // Verrouillage
  locked: boolean;
}
