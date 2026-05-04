import Contract from "./Contract";

export default interface Person {
  id: number;
  firstName: string;
  lastName: string;
  birthCountry: string;
  birthDate: Date;
  birthCity: string;
  sex: string;
  role: string;
  status: string;
  phoneNumber: string;
  email1: string;
  email2: string;
  taxAddress: string;
  postalAddress: string;
  contracts: Contract[];
  createdDate: Date;
  updatedDate: Date;
  locked: boolean;
}

export interface PersonTypeaheadDto {
  id: number;
  firstName: string;
  lastName: string;
}
