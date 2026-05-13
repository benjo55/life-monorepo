import { useMemo, useReducer } from "react";
import { createAllocationEngine } from "./allocation.engine";
import {
  OperationCategory,
  BaseCompartment,
  BaseSupportLine,
  BaseSummary,
} from "./operation.types";
import { AllocationStrategy } from "./allocation.strategy";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyAllocationEngine = any;

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyAction = { type: string; payload?: any };

export function useBaseAllocationReducer<
  TSupport extends BaseSupportLine,
  TState extends {
    compartments: BaseCompartment<TSupport>[];
    summary: BaseSummary;
    validationErrors?: string[];
  },
>(
  initialState: TState,
  category: OperationCategory,
  strategy: AllocationStrategy<TSupport, BaseSummary>,
  customReducer: (
    state: TState,
    action: AnyAction,
    engine: AnyAllocationEngine,
  ) => TState | null,
) {
  const engine = createAllocationEngine(
    strategy,
  ) as unknown as AnyAllocationEngine;

  function compute(state: TState, compartments: BaseCompartment<TSupport>[]) {
    const result = engine.compute({
      category, // 🔥 SINGLE SOURCE OF TRUTH
      compartments,
      summary: state.summary,
    });

    return {
      ...state,
      compartments: result.compartments,
      summary: result.summary,
      validationErrors: result.validationErrors ?? [],
    };
  }

  function reducer(state: TState, action: AnyAction): TState {
    if (action.type === "INIT") {
      return action.payload as TState;
    }

    /* ================= CUSTOM ================= */
    const customResult = customReducer(state, action, engine);
    if (customResult !== null && customResult !== undefined) {
      return customResult;
    }

    /* ================= WEIGHT UPDATE ================= */
    if (action.type === "SET_SUPPORT_WEIGHT") {
      const { compartmentId, supportId, weight } = action.payload as {
        compartmentId: number;
        supportId: number;
        weight: number;
      };

      const updatedCompartments = state.compartments.map((comp) => {
        if (comp.compartmentId !== compartmentId) return comp;

        return {
          ...comp,
          supports: comp.supports.map((s) =>
            s.supportId === supportId ? { ...s, newWeight: weight } : s,
          ),
        };
      });

      return compute(state, updatedCompartments);
    }

    /* ================= RESET ================= */
    if (action.type === "RESET_WEIGHTS") {
      const updatedCompartments = state.compartments.map((c) => ({
        ...c,
        supports: c.supports.map((s) => ({
          ...s,
          newWeight: 0,
        })),
      }));

      return compute(state, updatedCompartments);
    }

    /* ================= RECOMPUTE ================= */
    if (action.type === "RECOMPUTE") {
      return compute(state, state.compartments);
    }

    return state;
  }

  const [state, dispatch] = useReducer(reducer, initialState);

  const summary = useMemo(() => state.summary, [state.summary]);

  return {
    state,
    dispatch,
    summary,
  };
}
