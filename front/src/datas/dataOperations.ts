import { z } from "zod";
import schemaOperation from "../schemas/schemaOperation";
import Operation from "../entities/Operation";

// 🔹 Types dérivés du schéma
export type OperationForm = z.infer<typeof schemaOperation>;

// ------------------ FORMULAIRE INITIAL ------------------
export const dataOperationForm: OperationForm = {
  contractId: 0,

  type: "InitialPayment",
  status: "Pending",

  operationDate: new Date(), // ✅ Date
  amount: 0,
  currency: "EUR",
  details: null,

  allocations: [],

  createdDate: new Date(), // ✅ Date
  updatedDate: new Date(), // ✅ Date
  locked: false,
};

// ------------------ ENTITÉ OPÉRATION COMPLÈTE ------------------
export const dataOperation: Operation = {
  id: 0,
  contractId: 0,

  type: "InitialPayment",
  status: "Pending",

  operationDate: new Date(), // ✅ Date
  amount: 0,
  currency: "EUR",
  details: null,

  allocations: [],

  createdDate: new Date(), // ✅ Date
  updatedDate: new Date(), // ✅ Date
  locked: false,
};
