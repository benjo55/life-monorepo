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

  // ----------------------------------------------------
  // 🔹 Withdrawal (uniquement pour les rachats)
  // ----------------------------------------------------
  const withdrawal: WithdrawalDetailDto | undefined =
    form.type === "PartialWithdrawal" ||
    form.type === "TotalWithdrawal" ||
    form.type === "ScheduledWithdrawal"
      ? (withOptionalId({
          ...form.withdrawalDetail,
          operationId: id,
          grossAmount: form.withdrawalDetail?.grossAmount ?? 0,
          isScheduled: form.withdrawalDetail?.isScheduled ?? false,
          frequency: form.withdrawalDetail?.frequency ?? null,
          startDate: form.withdrawalDetail?.startDate ?? null,
        }) as WithdrawalDetailDto)
      : undefined;

  // ----------------------------------------------------
  // 🔹 Payment (uniquement pour les versements)
  // ----------------------------------------------------
  const payment: PaymentDetailDto | undefined =
    form.type === "InitialPayment" ||
    form.type === "FreePayment" ||
    form.type === "ScheduledPayment"
      ? (withOptionalId({
          ...form.paymentDetail,
          operationId: id,
          amount: form.paymentDetail?.amount ?? 0,
          frequency: form.paymentDetail?.frequency ?? null,
          startDate: form.paymentDetail?.startDate ?? null,
        }) as PaymentDetailDto)
      : undefined;

  // ----------------------------------------------------
  // 🔹 Arbitrage
  // ----------------------------------------------------
  const arbitrage: ArbitrageDetailDto | undefined =
    form.type === "Arbitrage"
      ? (withOptionalId({
          ...form.arbitrageDetail,
          operationId: id,
        }) as ArbitrageDetailDto)
      : undefined;

  // ----------------------------------------------------
  // 🔹 Advance
  // ----------------------------------------------------
  const advance: AdvanceDetailDto | undefined =
    form.type === "Advance"
      ? (withOptionalId({
          ...form.advanceDetail,
          operationId: id,
        }) as AdvanceDetailDto)
      : undefined;

  // ----------------------------------------------------
  // 🔹 Allocations (filtrage + mappage)
  // ----------------------------------------------------
  const allocations: OperationSupportAllocation[] = (form.allocations || [])
    // 🚫 On ignore les lignes vides (ni montant ni pourcentage)
    .filter((a) => (a.amount ?? 0) > 0 || (a.percentage ?? 0) > 0)
    .map(
      (a) =>
        withOptionalId({
          id: a.id,
          operationId: id,
          supportId:
            a.supportId && a.supportId > 0
              ? a.supportId
              : a.support?.id ?? a.support?.supportId ?? 0,
          amount: Math.abs(a.amount ?? 0), // ✅ toujours positif
          percentage: a.percentage ?? undefined,
          navAtOperation: a.navAtOperation ?? undefined,
          navDateAtOperation: a.navDateAtOperation ?? undefined,
          support: a.support ?? undefined, // utile côté front
        }) as OperationSupportAllocation
    );

  // ----------------------------------------------------
  // 🔹 Calcul automatique du montant global
  // ----------------------------------------------------
  const totalAmount =
    allocations.reduce((sum, a) => sum + (a.amount ?? 0), 0) ||
    form.amount ||
    0;

  // ----------------------------------------------------
  // 🔹 Construction finale de l'opération
  // ----------------------------------------------------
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
    amount: totalAmount, // ✅ cohérent avec les allocations
    currency: form.currency,

    withdrawalDetail: withdrawal,
    arbitrageDetail: arbitrage,
    advanceDetail: advance,
    paymentDetail: payment,

    allocations,

    createdDate: form.createdDate ?? now,
    updatedDate: now,
    locked: form.locked,
  };
};