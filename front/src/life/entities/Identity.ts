export type IdentityType = "INDIVIDUAL" | "COMPANY";

export default interface Identity {
  id: number;
  type: IdentityType;
  name: string;
  locked: boolean;
}
