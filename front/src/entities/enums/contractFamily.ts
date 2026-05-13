export enum ContractFamily {
  AssuranceVie = 0,
  Capitalisation = 1,
  PERIndividuel = 2,
  PERCollectif = 3,
  PERObligatoire = 4,
  Madelin = 5,
  Article83 = 6,
  PEA = 7,
  PrevoyanceCollective = 8,
  Dependance = 9,
  HommeClé = 10,
  Article39 = 11,
}

export const CONTRACT_FAMILY_LABELS: Record<ContractFamily, string> = {
  [ContractFamily.AssuranceVie]: "Assurance-vie",
  [ContractFamily.Capitalisation]: "Contrat de capitalisation",
  [ContractFamily.PERIndividuel]: "PER individuel (PERIN)",
  [ContractFamily.PERCollectif]: "PER collectif (PERCOL)",
  [ContractFamily.PERObligatoire]: "PER obligatoire (PERO)",
  [ContractFamily.Madelin]: "Contrat Madelin",
  [ContractFamily.Article83]: "Article 83",
  [ContractFamily.PEA]: "PEA",
  [ContractFamily.PrevoyanceCollective]: "Prévoyance collective",
  [ContractFamily.Dependance]: "Contrat dépendance",
  [ContractFamily.HommeClé]: "Homme-clé / Assurance-vie entreprise",
  [ContractFamily.Article39]: "Article 39",
};

export enum ExitMode {
  Capital = 0,
  Rente = 1,
  Both = 2,
}

export const EXIT_MODE_LABELS: Record<ExitMode, string> = {
  [ExitMode.Capital]: "Capital",
  [ExitMode.Rente]: "Rente",
  [ExitMode.Both]: "Capital ou Rente",
};
