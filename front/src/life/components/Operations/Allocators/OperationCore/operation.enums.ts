export enum UiFlow {
  SOURCE = "SOURCE", // arbitrage vente
  TARGET = "TARGET", // arbitrage achat
  EXISTING = "EXISTING", // contribution existant
  NEW = "NEW", // contribution nouveau support
  NEUTRAL = "NEUTRAL",
}

// Compat legacy: de nombreux modules importent encore OperationFlow.
export { UiFlow as OperationFlow };

export enum OperationMode {
  GLOBAL = "GLOBAL",
  COMPARTMENT = "COMPARTMENT",
  MANUAL = "MANUAL",
}

export const ArbitrageFlow = {
  SOURCE: UiFlow.SOURCE,
  TARGET: UiFlow.TARGET,
} as const;

export type ArbitrageFlow =
  (typeof ArbitrageFlow)[keyof typeof ArbitrageFlow];
