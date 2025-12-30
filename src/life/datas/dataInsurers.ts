import { z } from "zod";
import Insurer from "../entities/Insurer";
import schemaInsurer from "../schemas/schemaInsurer";

export type InsurerForm = z.infer<typeof schemaInsurer>;

// export const dataInsurers: Insurer[] = [];

export const dataInsurerForm: InsurerForm = {
  name: "",
  registrationNumber: "",
  foundedYear: 0,
  headQuarters: "",
  phoneNumber: "",
  email: "",
  postalAddress: "",
  webSite: "",
  isActive: "En activité",
  createdDate: new Date(),
  updatedDate: new Date(),
};

export const dataInsurer: Insurer = {
  id: 0,
  name: "",
  registrationNumber: "",
  foundedYear: 0,
  headQuarters: "",
  phoneNumber: "",
  email: "",
  postalAddress: "",
  webSite: "",
  isActive: "En activité",
  createdDate: new Date(),
  updatedDate: new Date(),
  locked: false,
};
