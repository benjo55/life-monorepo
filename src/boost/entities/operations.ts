import Categorie from "./categories";

export default interface Operation {
  id: number;
  descriptionOperation: string;
  dateOperation: Date;
  montantOperation: number;
  categorieOperation: Categorie;
  eligibleS1: number;
  eligibleS2: number;
  montantBoost: number;
}
