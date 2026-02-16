import FinancialSupport from "./FinancialSupport";

export interface OperationSupportAllocation {
  id?: number;
  operationId?: number;
  supportId: number;
  amount?: number;
  percentage?: number;
  shares?: number;

  navAtOperation?: number | null;
  navDateAtOperation?: Date | null;
  estimatedNav?: number | null;

  compartmentId?: number;
  compartment?: {
    id: number;
    label: string;
  };

  pru?: number | null;
  performance?: number | null;

  // 🔹 On garde l'objet complet pour l'UI
  support?: FinancialSupport;

  // 🔹 Données d’état du contrat (parts et montant détenus)
  currentShares?: number | null; // 🟢 ajouté
  currentAmount?: number | null; // 🟢 ajouté

  estimatedShares?: number | null; // 🟢 ajouté
  estimatedAmount?: number | null; // 🟢 ajouté

  // 🔹 Ajout pour calcul côté front uniquement
  calculatedAmount?: number;
}
