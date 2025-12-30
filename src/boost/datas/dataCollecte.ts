import { CollecteForm } from "../components/Collecte/EditableCollecte";
import Collecte from "../entities/collecte";

export const dataCollecte: Collecte = {
  id: 1,
  descriptionCollecte: "Collecte boostée 2025",
  prenomClient: "Laurent",
  nomClient: "LE CLOIREC",
  tauxCollecte1: 0.025,
  tauxCollecte2: 0.02,
};

export const dataCollecteForm: CollecteForm = {
  descriptionCollecte: dataCollecte.descriptionCollecte,
  prenomClient: dataCollecte.prenomClient,
  nomClient: dataCollecte.nomClient,
  tauxCollecte1: dataCollecte.tauxCollecte1,
  tauxCollecte2: dataCollecte.tauxCollecte2,
};
