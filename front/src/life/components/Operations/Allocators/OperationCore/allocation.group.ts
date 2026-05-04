import { BaseCompartment, BaseSupportLine } from "./operation.types";
import { OperationFlow } from "./operation.enums";

export interface AllocationGroup<TSupport extends BaseSupportLine> {
  groupId: string;

  flow: OperationFlow;

  compartments: BaseCompartment<TSupport>[];
}
