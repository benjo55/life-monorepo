import { z } from "zod";
import schemaOperation, {
  withdrawalDetailSchema,
  arbitrageDetailSchema,
  advanceDetailSchema,
  paymentDetailSchema,
} from "../schemas/schemaOperation";
import Operation from "../entities/Operation";

// 🔹 Types dérivés du schéma
export type OperationForm = z.infer<typeof schemaOperation>;
export type WithdrawalDetailForm = z.infer<typeof withdrawalDetailSchema>;
export type ArbitrageDetailForm = z.infer<typeof arbitrageDetailSchema>;
export type AdvanceDetailForm = z.infer<typeof advanceDetailSchema>;
export type PaymentDetailForm = z.infer<typeof paymentDetailSchema>;

// ------------------ FORMULAIRE INITIAL ------------------
export const dataOperationForm: OperationForm = {
  contractId: 0,
  compartmentId: null,

  type: "InitialPayment",
  status: "Pending",

  operationDate: new Date(), // ✅ Date
  amount: 26789,
  currency: "EUR",

  withdrawalDetail: undefined,
  arbitrageDetail: undefined,
  advanceDetail: undefined,
  paymentDetail: undefined,

  allocations: [],

  createdDate: new Date(), // ✅ Date
  updatedDate: new Date(), // ✅ Date
  locked: false,
};

// ------------------ ENTITÉ OPÉRATION COMPLÈTE ------------------
export const dataOperation: Operation = {
  id: 0,
  contractId: 0,
  compartmentId: null,

  type: "InitialPayment",
  status: "Pending",

  operationDate: new Date(), // ✅ Date
  amount: null,
  currency: "EUR",

  withdrawalDetail: undefined,
  arbitrageDetail: undefined,
  advanceDetail: undefined,
  paymentDetail: undefined,

  allocations: [],

  createdDate: new Date(), // ✅ Date
  updatedDate: new Date(), // ✅ Date
  locked: false,
};
