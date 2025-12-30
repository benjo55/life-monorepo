import Identity from "./Identity";

export type IdentityRelationType =
  | "EMPLOYEUR"
  | "SALARIÉ"
  | "GÉRANT"
  | "CONJOINT"
  | "PARENT"
  | "ENFANT"
  | "AUTRE";

export default interface IdentityRelation {
  id: number;
  source: Identity;
  target: Identity;
  relationType: IdentityRelationType;
}
