import { z } from "zod";
import Person from "../entities/Person";
import schemaPerson from "../schemas/schemaPerson";

export type PersonForm = z.infer<typeof schemaPerson>;

// export const dataPersons: Person[] = [];

export const dataPersonForm: PersonForm = {
  firstName: "Bénéficiaire",
  lastName: "1",
  birthCountry: "France",
  birthDate: new Date(),
  birthCity: "",
  sex: "Homme",
  role: "Client",
  phoneNumber: "+33111111111",
  taxAddress: "",
  postalAddress: "",
  status: "Majeur",
  email1: "a@b.top",
  email2: "a@b.top",
  createdDate: new Date(),
  updatedDate: new Date(),
  locked: false,
};

export const dataPerson: Person = {
  id: 0,
  firstName: "",
  lastName: "",
  birthCountry: "",
  birthDate: new Date(),
  birthCity: "",
  sex: "Homme",
  role: "Client",
  phoneNumber: "+33111111111",
  taxAddress: "",
  postalAddress: "",
  status: "",
  email1: "",
  email2: "",
  contracts: [],
  createdDate: new Date(),
  updatedDate: new Date(),
  locked: false,
};
