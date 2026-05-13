import Identity from "./Identity";
import { Individual } from "./Individual";
import { Company } from "./Company";

export const isIndividual = (identity: Identity): identity is Individual =>
  identity.type === "INDIVIDUAL";

export const isCompany = (identity: Identity): identity is Company =>
  identity.type === "COMPANY";
