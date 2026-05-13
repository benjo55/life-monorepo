import { OperationForm } from "../../datas/dataOperations";
import Operation from "../../entities/Operation";
import { OperationDetails } from "../../entities/OperationDetails";
import { OperationSupportAllocation } from "../../entities/OperationSupportAllocation";

/**
 * Nettoie les entités : retire l'id si <= 0 (utile pour EF côté back)
 */
const withOptionalId = <T extends { id?: number; operationId?: number }>(
  entity?: T,
): T | Omit<T, "id"> | undefined => {
  if (!entity) return undefined;
  if (!entity.id || entity.id <= 0) {
    const { id: _id, ...rest } = entity;
    return rest as Omit<T, "id">;
  }
  return entity;
};

/**
 * Formatte une OperationForm en Operation
 */
export const formatOperationEntity = (
  id: number,
  form: OperationForm,
): Operation => {
  const now = new Date();

  // ================= VALIDATION MINIMALE =================
  if (!form.contractId || form.contractId <= 0) {
    throw new Error("Operation must have a valid contractId.");
  }

  if (!form.type) {
    throw new Error("Operation type is required.");
  }

  // ================= ALLOCATIONS =================
  const allocations: OperationSupportAllocation[] = (form.allocations || [])
    .filter((a) => (a.amount ?? 0) > 0)
    .map((a) => {
      if (a.compartmentId == null) {
        throw new Error(
          `Allocation invalide : supportId=${a.supportId} sans compartiment`,
        );
      }

      return withOptionalId({
        id: a.id,
        operationId: id,
        supportId: a.supportId,
        amount: Math.abs(a.amount ?? 0),
        compartmentId: a.compartmentId, // ✅ maintenant safe
        flow: a.flow,
        percentage: a.percentage ?? undefined,
        navAtOperation: a.navAtOperation ?? undefined,
        navDateAtOperation: a.navDateAtOperation ?? undefined,
      }) as OperationSupportAllocation;
    });

  // ================= MONTANT GLOBAL =================
  let totalAmount = 0;

  if (allocations.length > 0) {
    if (form.type === "Arbitrage") {
      // 🔥 CORRECTION : on ne prend que les SOURCES
      totalAmount = (form.allocations ?? [])
        .filter((a) => (a.amount ?? 0) > 0 && a.flow === "SOURCE")
        .reduce((sum, a) => sum + (a.amount ?? 0), 0);
    } else {
      totalAmount = allocations.reduce((sum, a) => sum + (a.amount ?? 0), 0);
    }
  } else {
    totalAmount = form.amount ?? 0;
  }

  // ================= FINAL OBJECT =================
  return {
    id,
    contractId: form.contractId,

    type: form.type,
    status: form.status || "Pending",
    operationDate: form.operationDate,
    amount: totalAmount, // 🔐 unique source de vérité
    currency: form.currency,
    details: (form.details ?? null) as OperationDetails,

    allocations,

    createdDate: form.createdDate ?? now,
    updatedDate: now,
    locked: form.locked ?? false,
  };
};
