import { faker } from "@faker-js/faker";
import Person from "../../../entities/Person";

// Génère une seule instance de Person
const createPerson = (): Person => {
  return {
    id: faker.number.int(),
    firstName: faker.person.firstName(),
    lastName: faker.person.lastName(),
    email1: faker.internet.email(),
    email2: faker.internet.email(),
    phoneNumber: faker.phone.number(),
    birthCity: faker.location.city(),
    birthCountry: faker.location.country(),
    birthDate: faker.date.past(),
    sex: faker.helpers.arrayElement(["M", "F"]),
    role: faker.helpers.arrayElement(["Admin", "User", "Guest"]),
    taxAddress: faker.location.streetAddress(),
    postalAddress: faker.location.streetAddress(),
    contracts: [],
    createdDate: faker.date.past(),
    updatedDate: faker.date.past(),
    status: faker.helpers.arrayElement(["Single", "Married", "Divorced"]),
    locked: faker.datatype.boolean(),
  };
};

// Génère un tableau de `Person`
const range = (len: number) => {
  const arr: number[] = [];
  for (let i = 0; i < len; i++) {
    arr.push(i);
  }
  return arr;
};

export function makeData(...lens: number[]) {
  const makeDataLevel = (depth = 0): Person[] => {
    const len = lens[depth]!;
    return range(len).map((): Person => {
      return {
        ...createPerson(),
      };
    });
  };
  return makeDataLevel();
}
