// allocation.context.ts

import { AllocationGroup } from "./allocation.group";
import {
  BaseCompartment,
  BaseSummary,
  BaseSupportLine,
  OperationCategory,
} from "./operation.types";

export interface AllocationContext<
  TSupport extends BaseSupportLine,
  TCompartment extends BaseCompartment<TSupport>,
  TSummary extends BaseSummary,
> {
  category: OperationCategory;
  compartments: TCompartment[];
  summary: TSummary;
  groups?: AllocationGroup<TSupport>[];
  validationErrors?: string[];
  scope?: "GLOBAL" | "COMPARTMENT";
  selectedCompartmentId?: number;
}
