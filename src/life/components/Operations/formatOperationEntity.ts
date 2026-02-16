import { OperationForm } from "../../datas/dataOperations";
import Operation from "../../entities/Operation";
import {
  WithdrawalDetailDto,
  ArbitrageDetailDto,
  AdvanceDetailDto,
  PaymentDetailDto,
} from "../../dtos/OperationDtos";
import { OperationSupportAllocation } from "../../entities/OperationSupportAllocation";

/**
 * Nettoie les entités : retire l'id si <= 0 (utile pour EF côté back)
 */
const withOptionalId = <T extends { id?: number; operationId?: number }>(
  entity?: T
): T | Omit<T, "id"> | undefined => {
  if (!entity) return undefined;
  if (!entity.id || entity.id <= 0) {
    const { id, ...rest } = entity;
    return rest as Omit<T, "id">;
  }
  return entity;
};

/**
 * Formatte une OperationForm en Operation
 */
export const formatOperationEntity = (
  id: number,
  form: OperationForm
): Operation => {
  const now = new Date();

  // ================= VALIDATION MINIMALE =================
  if (!form.contractId || form.contractId <= 0) {
    throw new Error("Operation must have a valid contractId.");
  }

  if (!form.type) {
    throw new Error("Operation type is required.");
  }

  // ================= TYPE FLAGS =================
  const isPayment =
    form.type === "InitialPayment" ||
    form.type === "FreePayment" ||
    form.type === "ScheduledPayment";

  const isWithdrawal =
    form.type === "PartialWithdrawal" ||
    form.type === "TotalWithdrawal" ||
    form.type === "ScheduledWithdrawal";

  // ================= ALLOCATIONS =================
  const allocations: OperationSupportAllocation[] = (form.allocations || [])
    .filter((a) => (a.amount ?? 0) > 0)
    .map((a) =>
      withOptionalId({
        id: a.id,
        operationId: id,
        supportId:
          a.supportId && a.supportId > 0
            ? a.supportId
            : a.support?.id ?? 0,
        amount: Math.abs(a.amount ?? 0),
        percentage: a.percentage ?? undefined,
        navAtOperation: a.navAtOperation ?? undefined,
        navDateAtOperation: a.navDateAtOperation ?? undefined,
      }) as OperationSupportAllocation
    );

  // ================= MONTANT GLOBAL =================
  let totalAmount = 0;

  if (allocations.length > 0) {
    totalAmount = allocations.reduce(
      (sum, a) => sum + (a.amount ?? 0),
      0
    );
  } else {
    totalAmount = form.amount ?? 0;
  }

  // ================= PAYMENT =================
  const payment: PaymentDetailDto | undefined = isPayment
    ? (withOptionalId({
        ...form.paymentDetail,
        operationId: id,
        amount: totalAmount, // 🔐 toujours cohérent
        frequency: form.paymentDetail?.frequency ?? null,
        startDate: form.paymentDetail?.startDate ?? null,
      }) as PaymentDetailDto)
    : undefined;

  // ================= WITHDRAWAL =================
  const withdrawal: WithdrawalDetailDto | undefined = isWithdrawal
    ? (withOptionalId({
        ...form.withdrawalDetail,
        operationId: id,
        grossAmount: totalAmount,
        isScheduled: form.withdrawalDetail?.isScheduled ?? false,
        frequency: form.withdrawalDetail?.frequency ?? null,
        startDate: form.withdrawalDetail?.startDate ?? null,
      }) as WithdrawalDetailDto)
    : undefined;

  // ================= ARBITRAGE =================
  const arbitrage: ArbitrageDetailDto | undefined =
    form.type === "Arbitrage"
      ? (withOptionalId({
          ...form.arbitrageDetail,
          operationId: id,
        }) as ArbitrageDetailDto)
      : undefined;

  // ================= ADVANCE =================
  const advance: AdvanceDetailDto | undefined =
    form.type === "Advance"
      ? (withOptionalId({
          ...form.advanceDetail,
          operationId: id,
        }) as AdvanceDetailDto)
      : undefined;

  // ================= FINAL OBJECT =================
  return {
    id,
    contractId: form.contractId,
    compartmentId:
      form.compartmentId !== null && form.compartmentId !== undefined
        ? Number(form.compartmentId)
        : null,

    type: form.type,
    status: form.status || "Pending",
    operationDate: form.operationDate,
    amount: totalAmount, // 🔐 unique source de vérité
    currency: form.currency,

    withdrawalDetail: withdrawal,
    arbitrageDetail: arbitrage,
    advanceDetail: advance,
    paymentDetail: payment,

    allocations,

    createdDate: form.createdDate ?? now,
    updatedDate: now,
    locked: form.locked ?? false,
  };
};
