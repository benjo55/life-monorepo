import { useMemo, useReducer } from "react";
import { createAllocationEngine } from "./allocation.engine";
import { OperationCategory } from "./operation.types";

export function useBaseAllocationReducer<
  TState extends {
    compartments: any[];
    summary: any;
    validationErrors?: string[];
  },
>(
  initialState: TState,
  category: OperationCategory,
  strategy: any,
  customReducer: (state: TState, action: any, engine: any) => TState | null,
) {
  const engine = createAllocationEngine(strategy);

  function compute(state: TState, compartments: any[]) {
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

  function reducer(state: TState, action: any): TState {
    if (action.type === "INIT") {
      return action.payload;
    }

    /* ================= CUSTOM ================= */
    const customResult = customReducer(state, action, engine);
    if (customResult !== null && customResult !== undefined) {
      return customResult;
    }

    /* ================= WEIGHT UPDATE ================= */
    if (action.type === "SET_SUPPORT_WEIGHT") {
      const { compartmentId, supportId, weight } = action.payload;

      const updatedCompartments = state.compartments.map((comp: any) => {
        if (comp.compartmentId !== compartmentId) return comp;

        return {
          ...comp,
          supports: comp.supports.map((s: any) =>
            s.supportId === supportId ? { ...s, newWeight: weight } : s,
          ),
        };
      });

      return compute(state, updatedCompartments);
    }

    /* ================= RESET ================= */
    if (action.type === "RESET_WEIGHTS") {
      const updatedCompartments = state.compartments.map((c: any) => ({
        ...c,
        supports: c.supports.map((s: any) => ({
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
