// src/datas/contractTypes.ts
export const contractType = {
  assurance: "Assurance",
  rente: "Rente",
  banque: "Banque",
} as const;

export type ContractTypeKey = keyof typeof contractType;
