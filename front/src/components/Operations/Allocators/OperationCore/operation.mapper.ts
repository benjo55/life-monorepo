import { ArbitrageFlow } from "./operation.enums";
import { OperationCategory } from "./operation.types";

/* =========================================================
 TYPES
========================================================= */

export interface OperationPayload {
  contractId: number;
  type: string;
  operationDate: string;
  amount: number;
  currency: string;
  compartmentId: undefined;

  allocations: {
    supportId: number;
    compartmentId: number;
    amount: number;
    flow?: ArbitrageFlow; // 🔥 AJOUT
  }[];
}

/* =========================================================
 INTERNAL TYPE (FRONT UNIQUEMENT)
========================================================= */

export interface InternalAllocation {
  supportId: number;
  compartmentId: number;
  amount: number;
  flow: ArbitrageFlow;
}

/* =========================================================
 EXTRACT (STATE → INTERNAL ALLOCATIONS)
========================================================= */

export function extractAllocationsFromState(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  compartments: any[],
  category: OperationCategory,
): InternalAllocation[] {
  if (!compartments?.length) return [];

  const amountKey =
    category === OperationCategory.INVEST
      ? "contributionAmount"
      : category === OperationCategory.DIVEST
        ? "withdrawalAmount"
        : "arbitrageAmount";

  const map = new Map<string, InternalAllocation>();

  for (const comp of compartments) {
    if (!comp?.compartmentId || !comp.supports?.length) continue;

    for (const s of comp.supports) {
      const rawAmount = s?.[amountKey];
      const amount = Math.abs(Number(rawAmount ?? 0));

      if (!amount || amount < 0.00001) continue;

      // 🔥 sécurité arbitrage
      const flow: ArbitrageFlow =
        category === OperationCategory.ARBITRAGE
          ? s.flow === "SOURCE"
            ? ArbitrageFlow.SOURCE
            : ArbitrageFlow.TARGET
          : ArbitrageFlow.TARGET; // défaut pour contribution

      const key = `${s.supportId}_${comp.compartmentId}_${flow}`;

      const existing = map.get(key);

      if (!existing) {
        map.set(key, {
          supportId: s.supportId,
          compartmentId: comp.compartmentId,
          amount,
          flow,
        });
      } else {
        existing.amount += amount;
      }
    }
  }

  return Array.from(map.values());
}

/* =========================================================
 BUILD PAYLOAD (INTERNAL → API)
========================================================= */

export function buildOperationPayload(params: {
  contractId: number;
  type: string;
  operationDate: string | Date;
  currency: string;
  allocations: InternalAllocation[];
}): OperationPayload {
  const isArbitrage = params.type === "Arbitrage";

  const round = (v: number) => Math.round(v * 100) / 100;

  const allocations = (params.allocations ?? []).filter(
    (a) =>
      a.amount > 0 &&
      a.supportId > 0 &&
      a.compartmentId !== undefined &&
      a.compartmentId !== null,
  );

  const totalAmount = round(
    isArbitrage
      ? allocations
          .filter((a) => a.flow === ArbitrageFlow.SOURCE)
          .reduce((sum, a) => sum + a.amount, 0)
      : allocations.reduce((sum, a) => sum + a.amount, 0),
  );

  return {
    contractId: params.contractId,
    type: params.type,
    operationDate:
      typeof params.operationDate === "string"
        ? new Date(params.operationDate).toISOString()
        : params.operationDate.toISOString(),
    currency: params.currency,
    amount: totalAmount,
    compartmentId: undefined,

    allocations: allocations.map((a) => ({
      supportId: a.supportId,
      compartmentId: a.compartmentId,
      amount: round(a.amount),
      ...(isArbitrage && { flow: a.flow }),
    })),
  };
}
