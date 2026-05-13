import { describe, it, expect } from "vitest";
import { formatOperationEntity } from "../formatOperationEntity";
import type { OperationForm } from "../../../datas/dataOperations";

const baseForm: OperationForm = {
  contractId: 5,
  type: "InitialPayment",
  status: "Pending",
  operationDate: new Date("2024-01-01"),
  amount: 1000,
  currency: "EUR",
  details: null,
  allocations: [],
  createdDate: new Date("2024-01-01"),
  updatedDate: new Date("2024-01-01"),
  locked: false,
};

describe("formatOperationEntity", () => {
  it("lève une erreur si contractId est 0", () => {
    expect(() =>
      formatOperationEntity(1, { ...baseForm, contractId: 0 }),
    ).toThrow("valid contractId");
  });

  it("lève une erreur si contractId est négatif", () => {
    expect(() =>
      formatOperationEntity(1, { ...baseForm, contractId: -1 }),
    ).toThrow("valid contractId");
  });

  it("lève une erreur si le type est absent", () => {
    expect(() =>
      formatOperationEntity(1, {
        ...baseForm,
        type: undefined as unknown as string,
      }),
    ).toThrow("type is required");
  });

  it("retourne une opération valide avec les champs de base", () => {
    const result = formatOperationEntity(42, baseForm);
    expect(result.id).toBe(42);
    expect(result.contractId).toBe(5);
    expect(result.type).toBe("InitialPayment");
    expect(result.status).toBe("Pending");
    expect(result.currency).toBe("EUR");
    expect(result.locked).toBe(false);
  });

  it('utilise "Pending" comme status par défaut si absent', () => {
    const result = formatOperationEntity(1, {
      ...baseForm,
      status: undefined as unknown as string,
    });
    expect(result.status).toBe("Pending");
  });

  it("utilise form.amount si aucune allocation", () => {
    const result = formatOperationEntity(1, {
      ...baseForm,
      amount: 500,
      allocations: [],
    });
    expect(result.amount).toBe(500);
  });

  it("filtre les allocations avec montant 0 ou négatif", () => {
    const result = formatOperationEntity(1, {
      ...baseForm,
      allocations: [
        { amount: 0, supportId: 1, compartmentId: 2, flow: "SOURCE", id: 1 },
        { amount: -10, supportId: 2, compartmentId: 2, flow: "SOURCE", id: 2 },
      ],
    });
    expect(result.allocations).toHaveLength(0);
  });

  it("lève une erreur si une allocation n'a pas de compartimentId", () => {
    expect(() =>
      formatOperationEntity(1, {
        ...baseForm,
        allocations: [
          {
            amount: 100,
            supportId: 1,
            compartmentId: null as unknown as number,
            flow: "SOURCE",
            id: 1,
          },
        ],
      }),
    ).toThrow("sans compartiment");
  });

  it("calcule le montant total depuis les allocations (hors Arbitrage)", () => {
    const result = formatOperationEntity(1, {
      ...baseForm,
      type: "InitialPayment",
      allocations: [
        { amount: 300, supportId: 1, compartmentId: 2, flow: "SOURCE", id: 1 },
        { amount: 200, supportId: 2, compartmentId: 2, flow: "SOURCE", id: 2 },
      ],
    });
    expect(result.amount).toBe(500);
    expect(result.allocations).toHaveLength(2);
  });

  it("calcule le montant d'un Arbitrage sur les allocations SOURCE uniquement", () => {
    const result = formatOperationEntity(1, {
      ...baseForm,
      type: "Arbitrage",
      allocations: [
        { amount: 400, supportId: 1, compartmentId: 2, flow: "SOURCE", id: 1 },
        { amount: 400, supportId: 2, compartmentId: 3, flow: "TARGET", id: 2 },
      ],
    });
    expect(result.amount).toBe(400);
  });

  it("retire l'id des allocations si id <= 0", () => {
    const result = formatOperationEntity(1, {
      ...baseForm,
      allocations: [
        { amount: 100, supportId: 1, compartmentId: 2, flow: "SOURCE", id: 0 },
      ],
    });
    expect((result.allocations[0] as { id?: number }).id).toBeUndefined();
  });

  it("conserve l'id des allocations si id > 0", () => {
    const result = formatOperationEntity(1, {
      ...baseForm,
      allocations: [
        { amount: 100, supportId: 1, compartmentId: 2, flow: "SOURCE", id: 7 },
      ],
    });
    expect(result.allocations[0].id).toBe(7);
  });
});
