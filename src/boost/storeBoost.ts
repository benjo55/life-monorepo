import { create } from "zustand";
import { CollecteForm } from "./components/Collecte/EditableCollecte";
import { OperationForm } from "./components/Operations/OperationForm";
import { dataCollecte, dataCollecteForm } from "./datas/dataCollecte";
import { dataOperationForm, dataOperations } from "./datas/dataOperations";
import Collecte from "./entities/collecte";
import Operation from "./entities/operations";

interface StoreBoost {
  collecteId?: number;
  collecte: Collecte;
  collecteForm: CollecteForm;
  setCollecteId: (id: number) => void;
  setCollecte: (collecte: CollecteForm) => void;
  setCollecteForm: (collecteForm: CollecteForm) => void;

  selectedCategory?: string;
  setSelectedCategory: (categorie: string) => void;

  operationId: number;
  operations: Operation[];
  operationForm: OperationForm;

  setOperationId: (id: number) => void;
  setOperations: (operations: Operation[]) => void;

  setOperationForm: (operationForm: OperationForm) => void;
}

const useStoreBoost = create<StoreBoost>((set) => ({
  collecte: dataCollecte,
  collecteForm: dataCollecteForm,
  setCollecteId: (id) => set(() => ({ collecteId: id })),
  setCollecte: (collecteForm) => {
    set((store) => ({
      collecte: {
        ...store.collecte,
        descriptionCollecte: collecteForm.descriptionCollecte,
        prenomClient: collecteForm.prenomClient,
        nomClient: collecteForm.nomClient,
        tauxCollecte1: collecteForm.tauxCollecte1,
        tauxCollecte2: collecteForm.tauxCollecte2,
      },
    }));
  },
  setCollecteForm: (collecteFormData) => {
    set((store) => ({
      collecteForm: {
        ...store.collecteForm,
        descriptionCollecte: collecteFormData.descriptionCollecte,
        prenomClient: collecteFormData.prenomClient,
        nomClient: collecteFormData.nomClient,
        tauxCollecte1: collecteFormData.tauxCollecte1,
        tauxCollecte2: collecteFormData.tauxCollecte2,
      },
    }));
  },

  setSelectedCategory: (categorie) =>
    set(() => ({ selectedCategory: categorie })),

  operationId: 0,
  operations: dataOperations,
  operationForm: dataOperationForm,
  setOperationId: (id) => set(() => ({ operationId: id })),
  setOperations: (operations) => set(() => ({ operations: operations })),

  setOperationForm: (operationForm) => {
    set((store) => ({
      operationForm: {
        ...store.operationForm,
        descriptionOperation: operationForm.descriptionOperation,
        dateOperation: operationForm.dateOperation,
        montantOperation: operationForm.montantOperation,
        categorieOperation: operationForm.categorieOperation,
      },
    }));
  },
}));

export default useStoreBoost;
