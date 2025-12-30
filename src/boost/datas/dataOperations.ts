import { OperationForm } from "../components/Operations/OperationForm";
import Categorie from "../entities/categories";
import Operation from "../entities/operations";

export const dataOperations: Operation[] = [
  {
    id: 1,
    descriptionOperation: "Investissement",
    montantOperation: 60000,
    dateOperation: new Date("2025-02-01"),
    categorieOperation: Categorie.Investissement,
    eligibleS1: 0,
    eligibleS2: 0,
    montantBoost: 0,
  },
  {
    id: 2,
    descriptionOperation: "Investissement Exceptionnel",
    montantOperation: 50000,
    dateOperation: new Date("2025-10-01"),
    categorieOperation: Categorie.Investissement,
    eligibleS1: 0,
    eligibleS2: 0,
    montantBoost: 0,
  },
  {
    id: 3,
    descriptionOperation: "Rachat 1",
    montantOperation: -65000,
    dateOperation: new Date("2025-11-01"),
    categorieOperation: Categorie.Desinvestissement,
    eligibleS1: 0,
    eligibleS2: 0,
    montantBoost: 0,
  },
  {
    id: 4,
    descriptionOperation: "Rachat 2",
    montantOperation: -20000,
    dateOperation: new Date("2025-11-16"),
    categorieOperation: Categorie.Desinvestissement,
    eligibleS1: 0,
    eligibleS2: 0,
    montantBoost: 0,
  },
  {
    id: 5,
    descriptionOperation: "Rachat 3",
    montantOperation: -5000,
    dateOperation: new Date("2025-11-18"),
    categorieOperation: Categorie.Desinvestissement,
    eligibleS1: 0,
    eligibleS2: 0,
    montantBoost: 0,
  },
];

export const dataOperationForm: OperationForm = {
  descriptionOperation: "",
  dateOperation: new Date("2025-07-31"),
  montantOperation: 0,
  categorieOperation: Categorie.Investissement,
};
