export const ClauseType = [
  {
    clauseType: "Standard",
    clauseExplanation:
      "Mon conjoint, à défaut mes enfants nés ou à naître, vivants ou représentés, par parts égales, à défaut mes héritiers.",
  },
  {
    clauseType: "Personnalisée",
    clauseExplanation:
      "Clause rédigée librement par le souscripteur, sans formalisme imposé.",
  },
  {
    clauseType: "Nominative",
    clauseExplanation:
      "Le bénéficiaire est désigné explicitement par nom et prénom.",
  },
  {
    clauseType: "Qualité bénéficiaire",
    clauseExplanation:
      "La clause mentionne une qualité ou un statut (ex : mon conjoint survivant).",
  },
  {
    clauseType: "Bénéficiaire acceptant",
    clauseExplanation:
      "Le bénéficiaire a accepté la clause ; sa modification exige son accord.",
  },
  {
    clauseType: "Bénéficiaire par cascade",
    clauseExplanation:
      "Prévoit un ordre successif de bénéficiaires si l’un est indisponible.",
  },
  {
    clauseType: "Bénéficiaire par adhésion",
    clauseExplanation:
      "Désignation implicite prévue par l’adhésion à un contrat collectif.",
  },
  {
    clauseType: "Indéfinie",
    clauseExplanation: "Aucun bénéficiaire précisé pour le moment.",
  },
] as const;
