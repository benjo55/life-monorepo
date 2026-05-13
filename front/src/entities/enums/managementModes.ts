// src/entities/enums/managementModes.ts

export enum ManagementMode {
  Libre = "Libre",
  Pilotee = "Pilotée",
  Horizon = "Horizon",
  Thematique = "Thématique",
  Automatique = "Automatique",
  Assistee = "Assistée",
}

export interface ManagementModeInfo {
  value: ManagementMode;
  label: string;
  definition: string;
  advantages: string[];
  disadvantages: string[];
}

export const MANAGEMENT_MODES: ManagementModeInfo[] = [
  {
    value: ManagementMode.Libre,
    label: "Gestion libre",
    definition:
      "L’épargnant (ou son conseiller) choisit directement la répartition entre les supports.",
    advantages: [
      "Liberté totale",
      "Possibilité d’adapter la stratégie à son profil",
    ],
    disadvantages: [
      "Nécessite une bonne connaissance des marchés",
      "Demande un suivi actif",
    ],
  },
  {
    value: ManagementMode.Pilotee,
    label: "Gestion pilotée (sous mandat)",
    definition:
      "L’épargnant délègue la gestion à une société de gestion/assureur qui applique un profil de risque prédéfini.",
    advantages: ["Pas de suivi actif", "Pilotage professionnel"],
    disadvantages: ["Moins de contrôle", "Frais supplémentaires possibles"],
  },
  {
    value: ManagementMode.Horizon,
    label: "Gestion à horizon",
    definition:
      "Allocation qui évolue automatiquement selon l’âge ou la durée restante (souvent la retraite).",
    advantages: ["Sécurisation progressive de l’épargne"],
    disadvantages: ["Allocation standardisée", "Peu personnalisée"],
  },
  {
    value: ManagementMode.Thematique,
    label: "Gestion thématique",
    definition:
      "L’assuré choisit une orientation sectorielle ou ISR/ESG, et la gestion applique cette stratégie.",
    advantages: ["Permet de donner du sens à l’investissement"],
    disadvantages: ["Moins diversifié", "Dépend des thématiques choisies"],
  },
  {
    value: ManagementMode.Automatique,
    label: "Gestion avec options automatiques",
    definition:
      "Ajout de mécanismes automatiques (sécurisation PV, stop-loss, investissement progressif, dynamisation intérêts).",
    advantages: [
      "Sécurisation et automatisation",
      "Réduit les erreurs humaines",
    ],
    disadvantages: ["Manque de souplesse", "Paramétrage complexe"],
  },
  {
    value: ManagementMode.Assistee,
    label: "Gestion conseillée / assistée",
    definition:
      "L’assuré reste décisionnaire mais reçoit des recommandations périodiques.",
    advantages: ["Autonomie accompagnée"],
    disadvantages: ["Dépend du sérieux des conseils reçus"],
  },
];
