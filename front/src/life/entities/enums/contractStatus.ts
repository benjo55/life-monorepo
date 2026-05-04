// src/datas/contractStatus.ts
export const contractStatus = {
  actif: "Actif",
  inactif: "Inactif",
  resilie: "Résilié",
} as const;

export type ContractStatusKey = keyof typeof contractStatus;
